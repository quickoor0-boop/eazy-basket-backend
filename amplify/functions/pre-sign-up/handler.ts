import type { PreSignUpTriggerHandler } from 'aws-lambda';

export const handler: PreSignUpTriggerHandler = async (event) => {
  event.response.autoConfirmUser = true;
  if (Object.prototype.hasOwnProperty.call(event.request.userAttributes, 'phone_number')) {
    event.response.autoVerifyPhone = true;
  }
  if (Object.prototype.hasOwnProperty.call(event.request.userAttributes, 'email')) {
    event.response.autoVerifyEmail = true;
  }
  return event;
};