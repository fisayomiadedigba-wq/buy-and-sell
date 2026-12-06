import axios from 'axios';

export const createSubscription = async (userId, values) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const { data } = await axios.post(
    `${process.env.REACT_APP_API}/api/seller/subscribe/${userId}`,
    values,
    config
  );
  return data;
};

export const getSubscription = async (userId) => {
  const { data } = await axios.get(
    `${process.env.REACT_APP_API}/api/seller/subscription/${userId}`
  );
  return data;
};

export const checkSubscriptionStatus = async (userId) => {
  const { data } = await axios.get(
    `${process.env.REACT_APP_API}/api/seller/subscription-status/${userId}`
  );
  return data;
};

export const renewSubscription = async (userId, values) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const { data } = await axios.put(
    `${process.env.REACT_APP_API}/api/seller/subscription/renew/${userId}`,
    values,
    config
  );
  return data;
};

export const getAllSubscriptions = async () => {
  const { data } = await axios.get(
    `${process.env.REACT_APP_API}/api/admin/subscriptions`
  );
  return data;
};
