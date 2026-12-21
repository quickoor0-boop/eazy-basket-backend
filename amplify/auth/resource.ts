import { defineAuth } from '@aws-amplify/backend';
import { preSignUp } from '../functions/pre-sign-up/resource';

export const auth = defineAuth({
  loginWith: {
    email: true, // Sandbox-compatible; maps phone → 91XXXXXXXXXX@eazybasket.in
  },
  triggers: {
    preSignUp,
  },
});