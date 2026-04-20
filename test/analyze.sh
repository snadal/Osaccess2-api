#!/bin/bash

files=(
  "users.test.js"
  "roles.test.js"
  "buildings.test.js"
  "floors.test.js"
  "spaces.test.js"
  "subspaces.test.js"
  "lockslots.test.js"
  "schedulers.test.js"
  "staff-management-users.test.js"
  "staff-management-roles.test.js"
  "staff-management-schedulers.test.js"
  "staff-management-keys.test.js"
  "access-profiles.test.js"
  "access-policies.test.js"
  "card-readers.test.js"
  "space-tags.test.js"
  "permissions.test.js"
  "email-templates.test.js"
  "incidence-reports.test.js"
  "hotel-management-users.test.js"
  "hotel-management-access-policies.test.js"
  "hotel-management-access-credentials.test.js"
  "gateway-slots.test.js"
  "extension-settings.test.js"
  "staff-management-access-profiles.test.js"
  "staff-management-access-policies.test.js"
  "staff-management-access-credentials.test.js"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    # Get the main list endpoint (look for the first one that appears in list context)
    endpoint=$(grep -E "GET.*List|List.*GET" "$file" -A 2 | grep -oE "'/api/v[^']*'" | head -1)
    [ -z "$endpoint" ] && endpoint=$(grep "makeRequest('GET'" "$file" -A 1 | grep -oE "'/api/v[^'?]*'" | head -1)
    
    # Check for fields test
    fields_test=$(grep -c "fields=" "$file" || echo 0)
    
    # Get last logTest
    last_test=$(grep "logTest(" "$file" | tail -1 | sed "s/.*logTest('//" | sed "s/').*//")
    
    echo "$file|$endpoint|$([ $fields_test -gt 0 ] && echo 'yes' || echo 'no')|$last_test"
  fi
done
