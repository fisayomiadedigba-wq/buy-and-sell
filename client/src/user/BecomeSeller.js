import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { isAuthenticated } from '../actions/auth';
import { submitApplication, getApplication } from '../actions/sellerApplication';
import { Form, Button, Card, Alert, Spin } from 'antd';

const BecomeSeller = () => {
  const { user, token } = isAuthenticated();
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [status, setStatus] = useState('not_applied');
  const [values, setValues] = useState({
    businessName: '',
    businessDescription: '',
    businessAddress: '',
    businessPhone: '',
    businessType: 'individual',
  });

  useEffect(() => {
    loadApplication();
  }, []);

  const loadApplication = async () => {
    try {
      const res = await getApplication(user._id);
      if (res.data) {
        setApplication(res.data);
        setStatus(res.data.status);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await submitApplication(user._id, values);
      setStatus('pending');
      setApplication(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const handleChange = (name) => (e) => {
    setValues({ ...values, [name]: e.target.value });
  };

  const renderStatus = () => {
    if (status === 'not_applied') {
      return (
        <Card className="card-shadow mt-4">
          <h3 className="mb-4">Become a Seller</h3>
          <p className="mb-4">
            Start selling on our marketplace for just ₦10,000/month. Fill out the
            form below to apply.
          </p>
          <Form onSubmit={handleSubmit}>
            <div className="form-group mb-3">
              <label>Business Name *</label>
              <input
                type="text"
                className="form-control"
                value={values.businessName}
                onChange={handleChange('businessName')}
                required
              />
            </div>
            <div className="form-group mb-3">
              <label>Business Type *</label>
              <select
                className="form-control"
                value={values.businessType}
                onChange={handleChange('businessType')}
              >
                <option value="individual">Individual</option>
                <option value="registered_business">Registered Business</option>
              </select>
            </div>
            <div className="form-group mb-3">
              <label>Business Description *</label>
              <textarea
                className="form-control"
                rows="4"
                value={values.businessDescription}
                onChange={handleChange('businessDescription')}
                required
              />
            </div>
            <div className="form-group mb-3">
              <label>Business Address *</label>
              <input
                type="text"
                className="form-control"
                value={values.businessAddress}
                onChange={handleChange('businessAddress')}
                required
              />
            </div>
            <div className="form-group mb-3">
              <label>Business Phone *</label>
              <input
                type="text"
                className="form-control"
                value={values.businessPhone}
                onChange={handleChange('businessPhone')}
                required
              />
            </div>
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={loading}
              block
              size="large"
            >
              Submit Application
            </Button>
          </Form>
        </Card>
      );
    } else if (status === 'pending') {
      return (
        <Card className="card-shadow mt-4">
          <Alert
            message="Application Pending"
            description="Your seller application is under review. We will notify you once it's approved."
            type="info"
            showIcon
            className="mb-3"
          />
          <p>
            <strong>Submitted on:</strong>{' '}
            {new Date(application.createdAt).toLocaleDateString()}
          </p>
        </Card>
      );
    } else if (status === 'approved') {
      return (
        <Card className="card-shadow mt-4">
          <Alert
            message="Application Approved!"
            description="Congratulations! Your application has been approved. Please subscribe to start selling."
            type="success"
            showIcon
            className="mb-3"
          />
          <Link to="/seller/subscribe" className="btn btn-primary btn-lg">
            Subscribe Now (₦10,000/month)
          </Link>
        </Card>
      );
    } else if (status === 'rejected') {
      return (
        <Card className="card-shadow mt-4">
          <Alert
            message="Application Rejected"
            description={`Reason: ${application.rejectionReason}`}
            type="error"
            showIcon
            className="mb-3"
          />
          <Button
            type="primary"
            onClick={() => {
              setStatus('not_applied');
              setApplication(null);
            }}
          >
            Apply Again
          </Button>
        </Card>
      );
    }
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-8 mx-auto">
          {renderStatus()}
        </div>
      </div>
    </div>
  );
};

export default BecomeSeller;
