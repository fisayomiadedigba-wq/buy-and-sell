import React, { useState, useEffect } from 'react';
import { isAuthenticated } from '../actions/auth';
import {
  getAllApplications,
  approveApplication,
  rejectApplication,
} from '../actions/sellerApplication';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Tag,
  Space,
} from 'antd';
import moment from 'moment';

const SellerApplications = () => {
  const { user, token } = isAuthenticated();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const res = await getAllApplications();
      setApplications(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleApprove = async (applicationId) => {
    try {
      await approveApplication(applicationId, user._id, user.role);
      message.success('Application approved successfully');
      loadApplications();
    } catch (err) {
      console.log(err);
      message.error('Failed to approve application');
    }
  };

  const handleReject = async () => {
    try {
      await rejectApplication(
        selectedApplication._id,
        user._id,
        user.role,
        rejectionReason
      );
      message.success('Application rejected');
      setRejectModalVisible(false);
      setRejectionReason('');
      setSelectedApplication(null);
      loadApplications();
    } catch (err) {
      console.log(err);
      message.error('Failed to reject application');
    }
  };

  const showRejectModal = (application) => {
    setSelectedApplication(application);
    setRejectModalVisible(true);
  };

  const columns = [
    {
      title: 'Applicant',
      dataIndex: ['user', 'name'],
      key: 'applicant',
    },
    {
      title: 'Business Name',
      dataIndex: 'businessName',
      key: 'businessName',
    },
    {
      title: 'Business Type',
      dataIndex: 'businessType',
      key: 'businessType',
      render: (type) => (
        <Tag color={type === 'registered_business' ? 'blue' : 'green'}>
          {type === 'registered_business' ? 'Registered Business' : 'Individual'}
        </Tag>
      ),
    },
    {
      title: 'Business Phone',
      dataIndex: 'businessPhone',
      key: 'businessPhone',
    },
    {
      title: 'Applied On',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => moment(date).format('YYYY-MM-DD'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = 'default';
        if (status === 'pending') color = 'orange';
        if (status === 'approved') color = 'green';
        if (status === 'rejected') color = 'red';
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          {record.status === 'pending' && (
            <>
              <Button
                type="primary"
                size="small"
                onClick={() => handleApprove(record._id)}
              >
                Approve
              </Button>
              <Button
                danger
                size="small"
                onClick={() => showRejectModal(record)}
              >
                Reject
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="container mt-5">
      <Card className="card-shadow">
        <h3 className="mb-4">Seller Applications</h3>
        <Table
          columns={columns}
          dataSource={applications}
          rowKey="_id"
          loading={loading}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ padding: '16px' }}>
                <p>
                  <strong>Business Description:</strong> {record.businessDescription}
                </p>
                <p>
                  <strong>Business Address:</strong> {record.businessAddress}
                </p>
                <p>
                  <strong>Applicant Email:</strong> {record.user?.email}
                </p>
                <p>
                  <strong>Applicant Phone:</strong> {record.user?.phone}
                </p>
                {record.status === 'rejected' && record.rejectionReason && (
                  <p>
                    <strong>Rejection Reason:</strong> {record.rejectionReason}
                  </p>
                )}
                {record.reviewedBy && (
                  <p>
                    <strong>Reviewed By:</strong> {record.reviewedBy?.name} on{' '}
                    {moment(record.reviewedAt).format('YYYY-MM-DD HH:mm')}
                  </p>
                )}
              </div>
            ),
          }}
        />
      </Card>

      <Modal
        title="Reject Application"
        visible={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => {
          setRejectModalVisible(false);
          setRejectionReason('');
          setSelectedApplication(null);
        }}
      >
        <Form layout="vertical">
          <Form.Item label="Rejection Reason">
            <Input.TextArea
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a reason for rejection"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SellerApplications;
