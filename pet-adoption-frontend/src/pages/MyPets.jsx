import { useState, useEffect } from "react";
import { Card, Table, Tag, Button, Space, message, Modal, Form, Input, Select, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { getMyPets, updatePet, patchPetStatus } from "../api";

const STATUS_MAP = { available: { text: "可领养", color: "#10B981" }, pending: { text: "待审核", color: "#F59E0B" }, adopted: { text: "已领养", color: "#9CA3AF" }, hidden: { text: "已下架", color: "#EF4444" } };

export default function MyPets() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editVisible, setEditVisible] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!localStorage.getItem("token")) { message.warning("请先登录"); navigate("/login"); return; }
    fetchPets();
  }, []);

  const fetchPets = () => {
    setLoading(true);
    getMyPets().then((res) => {
      const items = res.data && res.data.items ? res.data.items : (Array.isArray(res) ? res : []);
      setPets(items);
    }).catch(() => setPets([])).finally(() => setLoading(false));
  };

  const handleEdit = (pet) => {
    setEditingPet(pet);
    form.setFieldsValue(pet);
    setEditVisible(true);
  };

  const handleUpdate = () => {
    form.validateFields().then((values) => {
      updatePet(editingPet.id, values).then(() => {
        message.success("更新成功");
        setEditVisible(false);
        fetchPets();
      }).catch((e) => message.error(e || "更新失败"));
    });
  };

  const handleStatusChange = (id, status) => {
    patchPetStatus(id, status).then(() => {
      message.success("状态已更新");
      fetchPets();
    }).catch((e) => message.error(e || "更新失败"));
  };

  const columns = [
    { title: "宠物名称", dataIndex: "name", render: (v, r) => <span style={{ fontWeight: 600 }}>{v}</span> },
    { title: "类型", dataIndex: "species", render: (v) => v === "dog" ? "🐕 狗狗" : v === "cat" ? "🐈 猫咪" : "🐾 其他" },
    { title: "状态", dataIndex: "status", render: (s) => { const m = STATUS_MAP[s] || STATUS_MAP.pending; return <Tag color={m.color}>{m.text}</Tag>; } },
    { title: "创建时间", dataIndex: "createdAt", render: (t) => t ? new Date(t).toLocaleDateString() : "-" },
    { title: "操作", render: (_, r) => (
      <Space>
        <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)}>编辑</Button>
        {r.status === "available" && <Popconfirm title="确认下架？" onConfirm={() => handleStatusChange(r.id, "hidden")}><Button size="small" danger icon={<DeleteOutlined />}>下架</Button></Popconfirm>}
        {r.status === "hidden" && <Button size="small" type="link" onClick={() => handleStatusChange(r.id, "available")}>重新上架</Button>}
      </Space>
    )},
  ];

  return (
    <Card title={<span style={{ fontSize: 18, fontWeight: 600 }}>我的发布</span>} extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => navigate("/publish")}>发布新宠物</Button>} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      <Table columns={columns} dataSource={pets} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      <Modal title="编辑宠物信息" open={editVisible} onCancel={() => setEditVisible(false)} onOk={handleUpdate} okText="保存" cancelText="取消">
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="宠物名字" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="story" label="宠物故事" rules={[{ required: true }]}><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="adoptionRequirements" label="领养条件"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
