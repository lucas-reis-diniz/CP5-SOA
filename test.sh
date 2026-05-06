BASE="http://localhost:3000/api"
PASS=0
FAIL=0
TOTAL=0

GREEN="\033[0;32m"
RED="\033[0;31m"
YELLOW="\033[1;33m"
CYAN="\033[0;36m"
NC="\033[0m"

assert_status() {
  local label="$1"
  local expected="$2"
  local actual="$3"
  TOTAL=$((TOTAL + 1))
  if [ "$actual" = "$expected" ]; then
    echo -e "  ${GREEN}PASS${NC} [$actual] $label"
    PASS=$((PASS + 1))
  else
    echo -e "  ${RED}FAIL${NC} [$actual != $expected] $label"
    FAIL=$((FAIL + 1))
  fi
}

assert_json_field() {
  local label="$1"
  local body="$2"
  local field="$3"
  local expected="$4"
  TOTAL=$((TOTAL + 1))
  local actual
  actual=$(echo "$body" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('$field','__MISSING__'))" 2>/dev/null)
  if [ "$actual" = "$expected" ]; then
    echo -e "  ${GREEN}PASS${NC} $label ($field=$actual)"
    PASS=$((PASS + 1))
  else
    echo -e "  ${RED}FAIL${NC} $label ($field: '$actual' != '$expected')"
    FAIL=$((FAIL + 1))
  fi
}

assert_json_has_field() {
  local label="$1"
  local body="$2"
  local field="$3"
  TOTAL=$((TOTAL + 1))
  local exists
  exists=$(echo "$body" | python3 -c "import sys,json; d=json.load(sys.stdin); print('yes' if '$field' in d else 'no')" 2>/dev/null)
  if [ "$exists" = "yes" ]; then
    echo -e "  ${GREEN}PASS${NC} $label (campo '$field' presente)"
    PASS=$((PASS + 1))
  else
    echo -e "  ${RED}FAIL${NC} $label (campo '$field' ausente)"
    FAIL=$((FAIL + 1))
  fi
}

# Verifica se o servidor esta rodando
echo ""
echo -e "${CYAN}Verificando servidor...${NC}"
HTTP=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/../")
if [ "$HTTP" != "200" ]; then
  echo -e "${RED}Servidor nao esta rodando em localhost:3000. Inicie com 'npm start'.${NC}"
  exit 1
fi
echo -e "${GREEN}Servidor OK${NC}"
echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  1. HOSPEDES (CRUD + validacao)${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"

# 1.1 Listar hospedes (seed)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/guests")
assert_status "GET /guests - listar" "200" "$HTTP"

# 1.2 Buscar por ID (seed)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/guests/11111111-1111-1111-1111-111111111111")
assert_status "GET /guests/:id - buscar existente" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  nome correto" "$BODY" "full_name" "Ana Silva"

# 1.3 Buscar ID inexistente → 404
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/guests/00000000-0000-0000-0000-000000000000")
assert_status "GET /guests/:id - inexistente" "404" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_has_field "  erro padronizado tem errorCode" "$BODY" "errorCode"
assert_json_has_field "  erro padronizado tem timestamp" "$BODY" "timestamp"
assert_json_has_field "  erro padronizado tem path" "$BODY" "path"

# 1.4 Criar hospede
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/guests" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"Teste User","document":"00011122233","email":"teste@test.com","phone":"+55-11-90000-0000"}')
assert_status "POST /guests - criar" "201" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  nome criado" "$BODY" "full_name" "Teste User"
GUEST_ID=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

# 1.5 Documento duplicado → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/guests" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"Duplicado","document":"00011122233","email":"outro@test.com"}')
assert_status "POST /guests - doc duplicado" "409" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode correto" "$BODY" "errorCode" "DUPLICATE_RESOURCE"

# 1.6 Email duplicado → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/guests" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"Duplicado","document":"99900011100","email":"teste@test.com"}')
assert_status "POST /guests - email duplicado" "409" "$HTTP"

# 1.7 Validacao de campos → 400
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/guests" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"AB","email":"invalido"}')
assert_status "POST /guests - validacao falha" "400" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode VALIDATION_ERROR" "$BODY" "errorCode" "VALIDATION_ERROR"
assert_json_has_field "  tem campo details" "$BODY" "details"

# 1.8 Atualizar hospede
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PUT "$BASE/guests/$GUEST_ID" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"Teste Atualizado"}')
assert_status "PUT /guests/:id - atualizar" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  nome atualizado" "$BODY" "full_name" "Teste Atualizado"

# 1.9 Deletar hospede
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X DELETE "$BASE/guests/$GUEST_ID")
assert_status "DELETE /guests/:id - remover" "204" "$HTTP"

# 1.10 Confirmar que foi deletado
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/guests/$GUEST_ID")
assert_status "GET /guests/:id - confirmar exclusao" "404" "$HTTP"

echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  2. QUARTOS (CRUD + protecao exclusao)${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"

# 2.1 Listar quartos
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/rooms")
assert_status "GET /rooms - listar" "200" "$HTTP"

# 2.2 Buscar por ID
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/rooms/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")
assert_status "GET /rooms/:id - buscar" "200" "$HTTP"

# 2.3 Buscar inexistente → 404
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/rooms/00000000-0000-0000-0000-000000000000")
assert_status "GET /rooms/:id - inexistente" "404" "$HTTP"

# 2.4 Criar quarto
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/rooms" \
  -H 'Content-Type: application/json' \
  -d '{"number":999,"type":"SUITE","capacity":5,"price_per_night":900.00}')
assert_status "POST /rooms - criar" "201" "$HTTP"
BODY=$(cat /tmp/res.json)
ROOM_NEW_ID=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

# 2.5 Numero duplicado → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/rooms" \
  -H 'Content-Type: application/json' \
  -d '{"number":999,"type":"STANDARD","capacity":2,"price_per_night":100.00}')
assert_status "POST /rooms - numero duplicado" "409" "$HTTP"

# 2.6 Validacao → 400
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/rooms" \
  -H 'Content-Type: application/json' \
  -d '{"number":-1,"type":"INVALIDO","capacity":0}')
assert_status "POST /rooms - validacao falha" "400" "$HTTP"

# 2.7 Atualizar quarto (status INATIVO)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PUT "$BASE/rooms/$ROOM_NEW_ID" \
  -H 'Content-Type: application/json' \
  -d '{"status":"INATIVO"}')
assert_status "PUT /rooms/:id - inativar" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  status INATIVO" "$BODY" "status" "INATIVO"

# 2.8 Deletar quarto SEM reservas → 204
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X DELETE "$BASE/rooms/$ROOM_NEW_ID")
assert_status "DELETE /rooms/:id - sem reservas" "204" "$HTTP"

# 2.9 Deletar quarto COM reservas (101 tem reserva no seed) → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X DELETE "$BASE/rooms/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")
assert_status "DELETE /rooms/:id - com reservas bloqueado" "409" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode correto" "$BODY" "errorCode" "ROOM_HAS_RESERVATIONS"

echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  3. RESERVAS (CRUD + regras de negocio)${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"

# 3.1 Listar reservas
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/reservations")
assert_status "GET /reservations - listar" "200" "$HTTP"

# 3.2 Buscar por ID (seed)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/reservations/99999999-9999-9999-9999-999999999999")
assert_status "GET /reservations/:id - buscar" "200" "$HTTP"

# 3.3 Buscar inexistente → 404
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/reservations/00000000-0000-0000-0000-000000000000")
assert_status "GET /reservations/:id - inexistente" "404" "$HTTP"

# 3.4 Criar reserva valida
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"22222222-2222-2222-2222-222222222222",
    "room_id":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    "checkin_expected":"2026-06-01",
    "checkout_expected":"2026-06-05",
    "num_guests":2
  }')
assert_status "POST /reservations - criar" "201" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  status CREATED" "$BODY" "status" "CREATED"
RES_ID=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)
# Valor estimado = 4 diarias * 380 = 1520
EST=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['estimated_amount'])" 2>/dev/null)
TOTAL=$((TOTAL + 1))
if [ "$EST" = "1520" ] || [ "$EST" = "1520.0" ]; then
  echo -e "  ${GREEN}PASS${NC} estimated_amount = $EST (4 * 380)"
  PASS=$((PASS + 1))
else
  echo -e "  ${RED}FAIL${NC} estimated_amount = $EST (esperado 1520)"
  FAIL=$((FAIL + 1))
fi

# 3.5 REGRA 1: datas invalidas (checkout <= checkin) → 400
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"22222222-2222-2222-2222-222222222222",
    "room_id":"cccccccc-cccc-cccc-cccc-cccccccccccc",
    "checkin_expected":"2026-07-10",
    "checkout_expected":"2026-07-05"
  }')
assert_status "REGRA 1: checkout < checkin" "400" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "INVALID_DATE_RANGE"

# 3.6 REGRA 2: sobreposicao de datas → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"11111111-1111-1111-1111-111111111111",
    "room_id":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    "checkin_expected":"2026-06-03",
    "checkout_expected":"2026-06-07"
  }')
assert_status "REGRA 2: sobreposicao de datas" "409" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "ROOM_UNAVAILABLE"

# 3.7 REGRA 3: capacidade excedida → 400
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"11111111-1111-1111-1111-111111111111",
    "room_id":"dddddddd-dddd-dddd-dddd-dddddddddddd",
    "checkin_expected":"2026-08-01",
    "checkout_expected":"2026-08-03",
    "num_guests":10
  }')
assert_status "REGRA 3: capacidade excedida" "400" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "CAPACITY_EXCEEDED"

# 3.8 Reserva em quarto INATIVO → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"11111111-1111-1111-1111-111111111111",
    "room_id":"eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    "checkin_expected":"2026-09-01",
    "checkout_expected":"2026-09-03"
  }')
assert_status "Reserva em quarto INATIVO" "409" "$HTTP"

# 3.9 Hospede inexistente → 404
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"00000000-0000-0000-0000-000000000000",
    "room_id":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    "checkin_expected":"2026-10-01",
    "checkout_expected":"2026-10-03"
  }')
assert_status "Reserva com hospede inexistente" "404" "$HTTP"

# 3.10 Listar por hospede
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" "$BASE/reservations/guest/22222222-2222-2222-2222-222222222222")
assert_status "GET /reservations/guest/:id - listar" "200" "$HTTP"

echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  4. FSM: Check-in / Check-out / Cancelar${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"

# Criar reserva para hoje (para testar checkin na janela)
TODAY=$(date +%Y-%m-%d)
TOMORROW=$(date -d "+1 day" +%Y-%m-%d 2>/dev/null || date -v+1d +%Y-%m-%d 2>/dev/null)

HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d "{
    \"guest_id\":\"11111111-1111-1111-1111-111111111111\",
    \"room_id\":\"cccccccc-cccc-cccc-cccc-cccccccccccc\",
    \"checkin_expected\":\"$TODAY\",
    \"checkout_expected\":\"$TOMORROW\"
  }")
assert_status "Criar reserva para hoje" "201" "$HTTP"
BODY=$(cat /tmp/res.json)
RES_TODAY=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

# 4.1 REGRA 4: checkout sem checkin → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/checkout")
assert_status "REGRA 4: checkout sem checkin" "409" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "INVALID_RESERVATION_STATE"

# 4.2 Check-in valido (hoje)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/checkin")
assert_status "Check-in valido (hoje)" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  status CHECKED_IN" "$BODY" "status" "CHECKED_IN"
assert_json_has_field "  tem checkin_at" "$BODY" "checkin_at"

# 4.3 REGRA 4: checkin duplo → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/checkin")
assert_status "REGRA 4: checkin duplo" "409" "$HTTP"

# 4.4 REGRA 4: cancelar apos checkin → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/cancel")
assert_status "REGRA 4: cancelar apos checkin" "409" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "INVALID_RESERVATION_STATE"

# 4.5 Check-out valido
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/checkout")
assert_status "Check-out valido" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  status CHECKED_OUT" "$BODY" "status" "CHECKED_OUT"
assert_json_has_field "  tem checkout_at" "$BODY" "checkout_at"
assert_json_has_field "  tem final_amount" "$BODY" "final_amount"

# 4.6 REGRA 4: checkout duplo → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_TODAY/checkout")
assert_status "REGRA 4: checkout duplo" "409" "$HTTP"

# 4.7 Cancelamento valido (criar nova reserva e cancelar)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"22222222-2222-2222-2222-222222222222",
    "room_id":"dddddddd-dddd-dddd-dddd-dddddddddddd",
    "checkin_expected":"2026-12-01",
    "checkout_expected":"2026-12-05"
  }')
BODY=$(cat /tmp/res.json)
RES_CANCEL=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_CANCEL/cancel")
assert_status "Cancelamento valido" "200" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  status CANCELED" "$BODY" "status" "CANCELED"

# 4.8 Cancelar ja cancelada → 409
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/$RES_CANCEL/cancel")
assert_status "REGRA 4: cancelar ja cancelada" "409" "$HTTP"

# 4.9 REGRA 5: checkin fora da janela (reserva do seed com data passada)
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X PATCH "$BASE/reservations/99999999-9999-9999-9999-999999999999/checkin")
assert_status "REGRA 5: checkin fora da janela" "422" "$HTTP"
BODY=$(cat /tmp/res.json)
assert_json_field "  errorCode" "$BODY" "errorCode" "CHECKIN_OUTSIDE_WINDOW"

# 4.10 Sobreposicao com reserva CANCELADA nao deve bloquear
HTTP=$(curl -s -o /tmp/res.json -w "%{http_code}" -X POST "$BASE/reservations" \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id":"11111111-1111-1111-1111-111111111111",
    "room_id":"dddddddd-dddd-dddd-dddd-dddddddddddd",
    "checkin_expected":"2026-12-01",
    "checkout_expected":"2026-12-05"
  }')
assert_status "Reserva no periodo de cancelada OK" "201" "$HTTP"

echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  5. SWAGGER / DOCS${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/api-docs/")
assert_status "Swagger UI acessivel" "200" "$HTTP"
# Nota: nao é 301/302, precisa ser 200

echo ""

# ============================================================
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo -e "${CYAN}  RESULTADO FINAL${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════${NC}"
echo ""
echo -e "  Total:  $TOTAL"
echo -e "  ${GREEN}Pass:   $PASS${NC}"
echo -e "  ${RED}Fail:   $FAIL${NC}"
echo ""

if [ "$FAIL" -eq 0 ]; then
  echo -e "  ${GREEN}TODOS OS TESTES PASSARAM${NC}"
else
  echo -e "  ${RED}$FAIL TESTE(S) FALHARAM${NC}"
fi
echo ""
