import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { isAuthenticated } from '../actions/auth';
import {
  createSubscription,
  checkSubscriptionStatus,
  renewSubscription,
} from '../actions/subscription';
import { PaystackButton } from 'react-paystack';
import { Card, Alert, Button, message, Spin } from 'antd';
import moment from 'moment';

const Subscribe = () => {
  const { user, token } = isAuthenticated();
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [key, setKey] = useState(Date.now());

  useEffect(() => {
    loadSubscriptionStatus();
  }, []);

  const loadSubscriptionStatus = async () => {
    try {
      const res = await checkSubscriptionStatus(user._id);
      setSubscriptionStatus(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const paystackConfig = {
    email: user.email,
    amount: 10000 * 100, // Amount in kobo (10000 Naira)
    publicKey: process.env.REACT_APP_PAYSTACK_PUBLIC_KEY || 'pk_test_your_public_key',
    metadata: {
      custom_fields: [
        {
          display_name: 'User ID',
          variable_name: 'user_id',
          value: user._id,
        },
      ],
    },
  };

  const handlePaystackSuccessAction = async (reference) => {
    setLoading(true);
    try {
      await createSubscription(user._id, {
        paymentReference: reference.reference,
        paymentMethod: 'paystack',
        transactionDetails: reference,
      });
      message.success('Subscription activated successfully!');
      loadSubscriptionStatus();
      setLoading(false);
      setKey(Date.now());
    } catch (err) {
      console.log(err);
      message.error('Failed to activate subscription');
      setLoading(false);
    }
  };

  const handlePaystackCloseAction = () => {
    console.log('Payment closed');
  };

  const handleRenewSuccess = async (reference) => {
    setLoading(true);
    try {
      await renewSubscription(user._id, {
        paymentReference: reference.reference,
        paymentMethod: 'paystack',
        transactionDetails: reference,
      });
      message.success('Subscription renewed successfully!');
      loadSubscriptionStatus();
      setLoading(false);
      setKey(Date.now());
    } catch (err) {
      console.log(err);
      message.error('Failed to renew subscription');
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (!subscriptionStatus) {
      return <Spin size="large" />;
    }

    if (user.role !== 'seller') {
      return (
        <Alert
          message="Not Approved"
          description="You must be approved as a seller before you can subscribe. Please apply to become a seller first."
          type="warning"
          showIcon
        />
      );
    }

    if (subscriptionStatus.isActive) {
      return (
        <>
          <Alert
            message="Active Subscription"
            description={
              <div>
                <p>Your subscription is active until {moment(subscriptionStatus.subscriptionExpiry).format('MMMM DD, YYYY')}</p>
                <p><strong>Days remaining:</strong> {subscriptionStatus.daysRemaining}</p>
              </div>
            }
            type="success"
            showIcon
            className="mb-4"
          />
          <Card className="card-shadow">
            <h4>Renew Subscription</h4>
            <p className="mb-3">Your subscription expires in {subscriptionStatus.daysRemaining} days. Renew now to continue selling.</p>
            <PaystackButton
              {...paystackConfig}
              text="Renew Subscription (₦10,000)"
              onSuccess={handleRenewSuccess}
              onClose={handlePaystackCloseAction}
              className="btn btn-primary btn-lg w-100"
              disabled={loading}
            />
          </Card>
        </>
      );
    }

    return (
      <>
        <Card className="card-shadow mb-4">
          <h3 className="mb-3">Seller Subscription</h3>
          <div className="text-center mb-4">
            <h1 className="display-44 text-success">₦10,000</h1>
            <p className="text-muted">per month</p>
          </div>
          <ul className="list-unstyled mb-4">
            <li className="mb-2">✓ List unlimited products</li>
            <li className="mb-2">✓ Manage your inventory</li>
            <li className="mb-2">✓ Access seller dashboard</li>
            <li className="mb-2">✓ Priority support</li>
          </ul>
        </Card>

        <Card className="card-shadow">
          <h4 className="mb-3">Secure Payment</h4>
          <p className="mb-3">Pay securely with Paystack. Your subscription will be activated immediately after payment.</p>
          <PaystackButton
            key={key}
            {...paystackConfig}
            text="Pay ₦10,000 and Subscribe"
            onSuccess={handlePaystackSuccessAction}
            onClose={handlePaystackCloseAction}
            className="btn btn-success btn-lg w-100"
            disabled={loading}
          />
        </Card>
      </>
    );
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-6 mx-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Subscribe;
