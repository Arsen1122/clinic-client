import { gql } from '@apollo/client';


export const REGISTER_MUTATION = gql`
  mutation Register(
    $username: String!
    $email: String!
    $password: String!
    $firstName: String!
    $lastName: String!
    $phoneNumber: String!
    $dateOfBirth: String
  ) {
    register(
      username: $username
      email: $email
      password: $password
      firstName: $firstName
      lastName: $lastName
      phoneNumber: $phoneNumber
      dateOfBirth: $dateOfBirth
    ) {
      token
      user {
        id
        username
        email
        firstName
        lastName
        role
      }
    }
  }
`;


export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        username
        email
        firstName
        lastName
        role
      }
    }
  }
`;


export const CREATE_APPOINTMENT_MUTATION = gql`
  mutation CreateAppointment(
    $doctorId: ID!
    $serviceId: ID!
    $appointmentDate: String!
    $appointmentTime: String!
    $notes: String
  ) {
    createAppointment(
      doctorId: $doctorId
      serviceId: $serviceId
      appointmentDate: $appointmentDate
      appointmentTime: $appointmentTime
      notes: $notes
    ) {
      id
      appointmentDate
      appointmentTime
      status
      queueNumber
      doctor {
        firstName
        lastName
      }
      service {
        name
        duration
      }
    }
  }
`;


export const UPDATE_APPOINTMENT_STATUS_MUTATION = gql`
  mutation UpdateAppointmentStatus(
    $id: ID!
    $status: AppointmentStatus!
    $cancellationReason: String
  ) {
    updateAppointmentStatus(
      id: $id
      status: $status
      cancellationReason: $cancellationReason
    ) {
      id
      status
      cancellationReason
    }
  }
`;


export const CANCEL_APPOINTMENT_MUTATION = gql`
  mutation CancelAppointment($id: ID!, $cancellationReason: String) {
    cancelAppointment(id: $id, cancellationReason: $cancellationReason) {
      id
      status
      cancellationReason
    }
  }
`;


export const CREATE_DOCTOR_MUTATION = gql`
  mutation CreateDoctor(
    $firstName: String!
    $lastName: String!
    $specialization: String!
    $email: String!
    $phoneNumber: String!
    $schedule: [DoctorScheduleInput!]!
  ) {
    createDoctor(
      firstName: $firstName
      lastName: $lastName
      specialization: $specialization
      email: $email
      phoneNumber: $phoneNumber
      schedule: $schedule
    ) {
      id
      firstName
      lastName
      specialization
    }
  }
`;


export const CREATE_SERVICE_MUTATION = gql`
  mutation CreateService(
    $name: String!
    $description: String!
    $duration: Int!
    $price: Float!
    $department: String!
  ) {
    createService(
      name: $name
      description: $description
      duration: $duration
      price: $price
      department: $department
    ) {
      id
      name
      price
      duration
    }
  }
`;


