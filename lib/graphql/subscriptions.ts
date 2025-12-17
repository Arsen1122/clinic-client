import { gql } from '@apollo/client';


export const QUEUE_UPDATED_SUBSCRIPTION = gql`
  subscription QueueUpdated($doctorId: ID!, $date: String!) {
    queueUpdated(doctorId: $doctorId, date: $date) {
      doctor {
        id
        firstName
        lastName
      }
      currentQueueNumber
      totalInQueue
      estimatedWaitTime
      appointments {
        id
        appointmentTime
        status
        queueNumber
        patient {
          firstName
          lastName
        }
      }
    }
  }
`;


export const APPOINTMENT_STATUS_CHANGED_SUBSCRIPTION = gql`
  subscription AppointmentStatusChanged($appointmentId: ID!) {
    appointmentStatusChanged(appointmentId: $appointmentId) {
      id
      status
      queueNumber
      doctor {
        firstName
        lastName
      }
    }
  }
`;


