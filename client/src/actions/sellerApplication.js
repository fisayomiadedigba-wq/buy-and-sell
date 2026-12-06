import axios from 'axios';

export const submitApplication = async (userId, values) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const { data } = await axios.post(
    `${process.env.REACT_APP_API}/api/seller/apply/${userId}`,
    values,
    config
  );
  return data;
};

export const getApplication = async (userId) => {
  const { data } = await axios.get(
    `${process.env.REACT_APP_API}/api/seller/application/${userId}`
  );
  return data;
};

export const getAllApplications = async () => {
  const { data } = await axios.get(
    `${process.env.REACT_APP_API}/api/admin/seller-applications`
  );
  return data;
};

export const approveApplication = async (applicationId, adminId, adminRole) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const { data } = await axios.put(
    `${process.env.REACT_APP_API}/api/admin/seller-application/approve/${applicationId}`,
    { adminId, adminRole },
    config
  );
  return data;
};

export const rejectApplication = async (
  applicationId,
  adminId,
  adminRole,
  rejectionReason
) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const { data } = await axios.put(
    `${process.env.REACT_APP_API}/api/admin/seller-application/reject/${applicationId}`,
    { adminId, adminRole, rejectionReason },
    config
  );
  return data;
};
