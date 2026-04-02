import { useState } from "react";
import { Form, Input, Button, Card, message, Select, Row, Col } from "antd";
import { UserOutlined, LockOutlined, PhoneOutlined } from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import { register, sendSmsCode } from "../api";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();

  const sendCode = async (phone) => {
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      message.error("请输入正确的手机号"); return;
    }
    setSending(true);
    try {
      await sendSmsCode(phone, "register");
      message.success("验证码已发送");
      setCountdown(60);
      const t = setInterval(() => {
        setCountdown((c) => { if (c <= 1) { clearInterval(t); return 0; } return c - 1; });
      }, 1000);
    } catch (e) {
      message.error(e || "发送失败");
    } finally {
      setSending(false);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await register(values);
      message.success("注册成功，请登录！");
      navigate("/login");
    } catch (err) {
      message.error(err || "注册失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "60px auto" }}>
      <Card title={<span style={{ fontSize: 22, fontWeight: 600, color: "#1F2937" }}>用户注册</span>} extra={<Link to="/login" style={{ color: "#FF6B35" }}>已有账号？去登录</Link>} style={{ borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", border: "1px solid #E5E7EB" }}>
        <Form name="register" onFinish={onFinish} layout="vertical" size="large">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="name" label="用户名" rules={[{ required: true, message: "请输入用户名" }]}>
                <Input prefix={<UserOutlined style={{ color: "#9CA3AF" }} />} placeholder="设置用户名" style={{ borderRadius: 8, height: 40 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="手机号" name="phone" rules={[{ required: true, message: "请输入手机号" }, { pattern: /^1[3-9]\d{9}$/, message: "格式不正确" }]}>
                <Input prefix={<PhoneOutlined style={{ color: "#9CA3AF" }} />} placeholder="常用手机号" style={{ borderRadius: 8, height: 40 }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="验证码">
            <Row gutter={8}>
              <Col span={14}>
                <Form.Item name="code" noStyle rules={[{ required: true, message: "请输入验证码" }]}><Input placeholder="短信验证码" style={{ borderRadius: 8, height: 40 }} /></Form.Item>
              </Col>
              <Col span={10}>
                <Button onClick={() => { const f = document.querySelector("[name=register]"); const ph = f && f.__ANT_FORM_ITEM_META__ && f.getFieldValue("phone"); sendCode(ph); }} disabled={countdown > 0} loading={sending} style={{ borderRadius: 8, height: 40, width: "100%" }}>{countdown > 0 ? countdown + "s" : "获取验证码"}</Button>
              </Col>
            </Row>
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: "请输入密码" }, { min: 6, message: "至少6位" }]} hasFeedback>
            <Input.Password prefix={<LockOutlined style={{ color: "#9CA3AF" }} />} placeholder="设置密码（至少6位）" style={{ borderRadius: 8, height: 40 }} />
          </Form.Item>
          <Form.Item name="confirmPassword" label="确认密码" dependencies={["password"]} rules={[{ required: true, message: "请确认密码" }, ({ getFieldValue }) => ({ validator(_, value) { if (!value || getFieldValue("password") === value) return Promise.resolve(); return Promise.reject(new Error("两次密码不一致")); } })]} hasFeedback>
            <Input.Password prefix={<LockOutlined style={{ color: "#9CA3AF" }} />} placeholder="再输入一次密码" style={{ borderRadius: 8, height: 40 }} />
          </Form.Item>
          <Form.Item name="role" label="身份" rules={[{ required: true, message: "请选择身份" }]}>
            <Select placeholder="选择身份" style={{ borderRadius: 8 }}>
              <Select.Option value="adopter">我想领养宠物</Select.Option>
              <Select.Option value="rescuer">我是救助者</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading} style={{ height: 48, borderRadius: 8, fontWeight: 500 }}>立即注册</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}