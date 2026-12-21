import React from 'react';
import { Tearsheet } from '@carbon/react';

// Test: Already migrated code should not be transformed again (idempotency)
export const AlreadyMigrated = () => {
  return (
    <Tearsheet open={true} onClose={() => {}}>
      <Tearsheet.Header>
        <Tearsheet.HeaderContent title="Already Migrated" />
      </Tearsheet.Header>
      <Tearsheet.Body>
        <Tearsheet.MainContent>
          <div>Body content</div>
        </Tearsheet.MainContent>
      </Tearsheet.Body>
    </Tearsheet>
  );
};
