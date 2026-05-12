#!/bin/bash

files=(
  "users.test.js"
  "roles.test.js"
  "buildings.test.js"
  "floors.test.js"
  "spaces.test.js"
  "subspaces.test.js"
  "lockslots.test.js"
  "access-schedulers.test.js"
  "staff-users.test.js"
  "staff-roles.test.js"
  "staff-access-schedulers.test.js"
  "staff-keys.test.js"
  "access-profiles.test.js"
  "access-policies.test.js"
  "card-readers.test.js"
  "space-tags.test.js"
  "permissions.test.js"
  "email-templates.test.js"
  "incidence-reports.test.js"
  "hotel-users.test.js"
  "hotel-access-policies.test.js"
  "hotel-access-credentials.test.js"
  "settings.test.js"
  "staff-access-profiles.test.js"
  "staff-access-policies.test.js"
  "staff-access-credentials.test.js"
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
