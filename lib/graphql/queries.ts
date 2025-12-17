import { gql } from '@apollo/client';


export const ME_QUERY = gql`
  query Me {
    me {
      id
      username
      email
      firstName
      lastName
      phoneNumber
      role
      dateOfBirth
    }
  }
`;


export const USERS_QUERY = gql`
  query Users($search: String) {
    users(search: $search) {
      id
      username
      email
      firstName
      lastName
    }
  }
`;


export const USER_QUERY = gql`
  query User($id: ID!) {
    user(id: $id) {
      id
      username
      email
      firstName
      lastName
    }
  }
`;


export const DOCTORS_QUERY = gql`
  query Doctors($specialization: String, $isActive: Boolean) {
    doctors(specialization: $specialization, isActive: $isActive) {
      id
      firstName
      lastName
      specialization
      email
      phoneNumber
      schedule {
        dayOfWeek
        startTime
        endTime
      }
      isActive
    }
  }
`;


export const DOCTOR_QUERY = gql`
  query Doctor($id: ID!) {
    doctor(id: $id) {
      id
      firstName
      lastName
      specialization
      schedule {
        dayOfWeek
        startTime
        endTime
      }
    }
  }
`;


export const SERVICES_QUERY = gql`
  query Services($department: String, $search: String) {
    services(department: $department, search: $search) {
      id
      name
      description
      duration
      price
      department
      isActive
    }
  }
`;


export const SERVICE_QUERY = gql`
  query Service($id: ID!) {
    service(id: $id) {
      id
      name
      description
      duration
      price
      department
      isActive
    }
  }
`;


export const APPOINTMENTS_QUERY = gql`
  query Appointments(
    $patientId: ID
    $doctorId: ID
    $date: String
    $status: AppointmentStatus
  ) {
    appointments(
      patientId: $patientId
      doctorId: $doctorId
      date: $date
      status: $status
    ) {
      id
      appointmentDate
      appointmentTime
      status
      queueNumber
      notes
      patient {
        id
        firstName
        lastName
      }
      doctor {
        id
        firstName
        lastName
        specialization
      }
      service {
        id
        name
        duration
        price
      }
    }
  }
`;


export const QUEUE_QUERY = gql`
  query Queue($doctorId: ID!, $date: String!) {
    queue(doctorId: $doctorId, date: $date) {
      doctor {
        id
        firstName
        lastName
        specialization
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
        service {
          name
          duration
        }
      }
    }
  }
`;


export const MY_APPOINTMENTS_QUERY = gql`
  query MyAppointments($status: AppointmentStatus) {
    myAppointments(status: $status) {
      id
      appointmentDate
      appointmentTime
      status
      queueNumber
      doctor {
        firstName
        lastName
        specialization
      }
      service {
        name
        duration
        price
      }
    }
  }
`;

