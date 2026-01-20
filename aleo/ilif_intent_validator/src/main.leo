// ILIF Intent Validator - Privacy-Preserving Intent Validation
// This program enables private transaction intent validation using zero-knowledge proofs
// SECURITY NOTE: Leo record consumption provides primary replay protection
// For production, consider upgrading to Leo's async/finalize pattern for on-chain nonce tracking

program ilif_intent_validator.aleo {
    
    // Record representing a private intent
    // Records in Aleo are encrypted and only visible to the owner
    // SECURITY: Records can only be used once (consumed on execution)
    record Intent {
        owner: address,        // Who created the intent
        target: address,       // Transaction target
        amount: u64,          // Amount in microcredits
        expiration: u64,      // Unix timestamp when intent expires
        nonce: field,         // Unique identifier for additional validation
    }
    
    // Transition to create a new private intent
    // This generates a zero-knowledge proof that the intent was created correctly
    transition create_intent(
        target: address,
        amount: u64,
        expiration: u64,
        nonce: field,  // Caller provides unique nonce
    ) -> Intent {
        // Input validation
        assert(amount > 0u64); // Ensure non-zero amount
        
        // Create and return the encrypted intent record
        return Intent {
            owner: self.caller,
            target: target,
            amount: amount,
            expiration: expiration,
            nonce: nonce,
        };
    }
    
    // Transition to validate an intent privately
    // Verifies the intent hasn't expired and belongs to the caller
    transition validate_intent(
        intent: Intent,
        current_time: u64,
    ) -> bool {
        // Check that the intent hasn't expired
        assert(current_time <= intent.expiration);
        
        // Verify that the caller is the intent owner
        assert(self.caller == intent.owner);
        
        // Intent is valid
        return true;
    }
    
    // Transition to execute an intent with validation
    // SECURITY: Record consumption provides replay protection
    // The intent record can only be used once - attempting to reuse will fail
    transition execute_intent(
        intent: Intent,
        current_time: u64,
    ) -> bool {
        // Validate the intent
        assert(current_time <= intent.expiration);
        assert(self.caller == intent.owner);
        
        // SECURITY: The intent record is consumed here and cannot be reused
        // This provides strong replay protection without requiring on-chain nonce tracking
        // Each Intent record is unique and can only be executed once
        
        return true;
    }
}
