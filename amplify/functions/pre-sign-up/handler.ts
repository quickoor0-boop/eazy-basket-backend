import type { PreSignUpTriggerHandler } from 'aws-lambda';

export const handler: PreSignUpTriggerHandler = async (event) => {
  // 1. Auto-confirm the user
  event.response.autoConfirmUser = true;

  // 2. Auto-verify the phone number if it exists
  if (event.request.userAttributes.hasOwnProperty('phone_number')) {
    event.response.autoVerifyPhone = true;
  }

  // 3. Auto-verify the email if it exists (for your synthetic email)
  if (event.request.userAttributes.hasOwnProperty('email')) {
    event.response.autoVerifyEmail = true;
  }

  return event;
};