import { useState, useEffect } from "react";
import { Card, Table, Tag, Button, Space, Modal, message, Form, Input, Avatar, Tabs, Empty } from "antd";
import { EditOutlined, LogoutOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getMyApplications, updateProfile, getMe } from "../api";

const STATUS_MAP = {
  pending: { text: "待审核", color: "orange" },
  approved: { text: "已通过", color: "green" },
  rejected: { text: "已拒绝", color: "red" },
  withdrawn: { text: "已撤回", color: "gray" },
};

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editVisible, setEditVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { message.warning("请先登录"); navigate("/login"); return; }
    Promise.all([
      getMe(),
      getMyApplications({ page: 1, pageSize: 20 }),
    ]).then(([uRes, aRes]) => {
      const u = uRes.data || uRes;
      setUser(u);
      const appItems = aRes.data && aRes.data.items ? aRes.data.items : (Array.isArray(aRes) ? aRes : []);
      setApps(appItems);
    }).catch(() => { setApps([]); }).finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    message.success("已退出登录");
    navigate("/");
  };

  const handleUpdateProfile = () => {
    form.validateFields().then((values) => {
      updateProfile(values).then(() => {
        message.success("资料已更新");
        setUser({ ...user, ...values });
        setEditVisible(false);
      }).catch((e) => message.error(e || "更新失败"));
    });
  };

  const appColumns = [
    { title: "宠物名称", dataIndex: "petName", render: (v, r) => v || ("pet" in r ? r.pet?.name : "#" + r.id) },
    { title: "申请时间", dataIndex: "createdAt", render: (t) => t ? new Date(t).toLocaleDateString() : "-" },
    { title: "状态", dataIndex: "status", render: (s) => { const m = STATUS_MAP[s] || STATUS_MAP.pending; return <Tag color={m.color}>{m.text}</Tag>; } },
    { title: "备注", dataIndex: "note", ellipsis: true },
    { title: "操作", render: (_, r) => r.status === "approved" ? <Button type="link" onClick={() => message.info("联系救助人功能开发中...")}>联系救助人</Button> : null },
  ];

  const tabItems = [
    { key: "apps", label: "我的申请", children: loading ? <div style={{ textAlign: "center", padding: 40 }}>加载中...</div> : apps.length === 0 ? <Empty description="暂无申请记录" /> : <Table columns={appColumns} dataSource={apps} rowKey="id" pagination={{ pageSize: 10 }} /> },
  ];

  return (
    <Space direction="vertical" style={{ width: "100%" }} size={16}>
      <Card title={<span style={{ fontSize: 18, fontWeight: 600 }}>个人资料</span>} extra={<Button icon={<EditOutlined />} onClick={() => { form.setFieldsValue(user); setEditVisible(true); }}>编辑资料</Button>} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <Space align="start">
          <Avatar size={80} src={user && user.avatar} style={{ background: "#FF6B35", flexShrink: 0 }} icon={<EditOutlined />} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 4 }}>{user && user.name ? user.name : "加载中..."}</div>
            <Space size={16} wrap>
              <span style={{ color: "#4B5563" }}>手机号：{user && user.phone ? user.phone.slice(0,3) + "****" + user.phone.slice(-4) : "-"}</span>
              <Tag color={user && user.role === "rescuer" ? "orange" : "blue"}>{user && user.role === "rescuer" ? "救助者" : "领养者"}</Tag>
            </Space>
          </div>
          <Button danger icon={<LogoutOutlined />} onClick={handleLogout}>退出登录</Button>
        </Space>
      </Card>

      <Card style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <Tabs items={tabItems} />
      </Card>

      <Modal title="编辑资料" open={editVisible} onCancel={() => setEditVisible(false)} onOk={handleUpdateProfile} okText="保存" cancelText="取消">
        <Form form={form} layout="vertical" initialValues={user || {}}>
          <Form.Item name="name" label="用户名" rules={[{ required: true, message: "请输入用户名" }]}><Input /></Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}