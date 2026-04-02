import { useState, useEffect } from "react";
import { Card, Form, Input, Select, Button, message, Steps, Space, Result, Checkbox } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { submitApplication, getPetDetail } from "../api";

const { TextArea } = Input;
const { Option } = Select;

export default function Application() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [pet, setPet] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (petId) {
      getPetDetail(petId).then((res) => {
        setPet(res.data || res);
      }).catch(() => {});
    }
  }, [petId]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await submitApplication(petId, values);
      setStep(1);
    } catch (err) {
      message.error(err || "提交失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <Result
        status="success"
        title="申请已提交成功！"
        subTitle={"您对宠物 " + (pet && pet.name ? pet.name : "#" + petId) + " 的领养申请已提交，救助人将在1-3天内审核，请保持手机畅通。"}
        extra={[
          <Button type="primary" key="home" onClick={() => navigate("/")}>返回首页</Button>,
          <Button key="profile" onClick={() => navigate("/profile")}>查看我的申请</Button>,
        ]}
      />
    );
  }

  return (
    <Card title={<span style={{ fontSize: 18, fontWeight: 600 }}>领养申请</span>} extra={<Button onClick={() => navigate("/")}>返回</Button>} style={{ maxWidth: 600, margin: "0 auto", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      <Steps current={step} items={[{ title: "填写申请" }, { title: "提交成功" }]} style={{ marginBottom: 32 }} />

      {pet && pet.name && (
        <Card style={{ background: "#FFF0EB", border: "1px solid #FFE4D6", borderRadius: 12, marginBottom: 24 }} bodyStyle={{ padding: 16 }}>
          <Space>
            {pet.photos && pet.photos[0] && <img src={pet.photos[0]} alt={pet.name} style={{ width: 60, height: 60, borderRadius: 8, objectFit: "cover" }} />}
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{pet.name}</div>
              <div style={{ color: "#4B5563", fontSize: 13 }}>{pet.breed || pet.species} · {pet.age || ""}</div>
            </div>
          </Space>
        </Card>
      )}

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="name" label="您的姓名" rules={[{ required: true, message: "请输入您的姓名" }]}><Input placeholder="请输入真实姓名" style={{ borderRadius: 8, height: 40 }} /></Form.Item>
        <Form.Item name="phone" label="联系电话" rules={[{ required: true, message: "请输入联系电话" }, { pattern: /^1[3-9]\\d{9}$/, message: "请输入正确的手机号" }]}><Input placeholder="请输入手机号" style={{ borderRadius: 8, height: 40 }} /></Form.Item>
        <Form.Item name="housing" label="住房情况" rules={[{ required: true, message: "请选择住房情况" }]}><Select placeholder="请选择" style={{ borderRadius: 8 }}><Option value="owned">自有住房</Option><Option value="rented">租房</Option><Option value="family">与家人同住</Option><Option value="other">其他</Option></Select></Form.Item>
        <Form.Item name="experience" label="养宠经验" rules={[{ required: true, message: "请选择养宠经验" }]}><Select placeholder="请选择" style={{ borderRadius: 8 }}><Option value="none">无经验（愿意学习）</Option><Option value="little">有一些经验</Option><Option value="experienced">经验丰富</Option></Select></Form.Item>
        <Form.Item name="reason" label="领养动机" rules={[{ required: true, message: "请描述您的领养动机" }, { min: 10, message: "至少10个字" }]}><TextArea rows={4} placeholder="请简要说明您为什么想领养这只宠物，以及您能为它提供什么样的生活..." style={{ borderRadius: 8 }} /></Form.Item>
        <Form.Item name="agree" valuePropName="checked" rules={[{ validator(_, value) { return value ? Promise.resolve() : Promise.reject(new Error("请勾选同意")); } }]}><Checkbox>我承诺为宠物提供安全、稳定的居所，不离不弃，科学喂养</Checkbox></Form.Item>
        <Form.Item><Space><Button type="primary" htmlType="submit" loading={loading} size="large" style={{ borderRadius: 8 }}>提交申请</Button><Button onClick={() => navigate("/")} size="large" style={{ borderRadius: 8 }}>取消</Button></Space></Form.Item>
      </Form>
    </Card>
  );
}
