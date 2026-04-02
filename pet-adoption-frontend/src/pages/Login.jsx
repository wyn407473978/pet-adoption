import { useState } from "react";
import { Form, Input, Button, Card, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await login(values);
      localStorage.setItem("token", res.data && res.data.token ? res.data.token : res.token);
      message.success("登录成功！");
      navigate("/");
    } catch (err) {
      message.error(err || "登录失败，请检查用户名和密码");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "80px auto" }}>
      <Card
        title={<span style={{ fontSize: 22, fontWeight: 600, color: "#1F2937" }}>用户登录</span>}
        extra={<Link to="/register" style={{ color: "#FF6B35" }}>还没有账号？去注册</Link>}
        style={{ borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", border: "1px solid #E5E7EB" }}
      >
        <Form name="login" onFinish={onFinish} layout="vertical" size="large">
          <Form.Item name="phone" rules={[{ required: true, message: "请输入手机号" }, { pattern: /^1[3-9]\\d{9}$/, message: "请输入正确格式手机号" }]}>
            <Input prefix={<UserOutlined style={{ color: "#9CA3AF" }} />} placeholder="手机号" style={{ borderRadius: 8, height: 48 }} />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: "请输入密码" }]}>
            <Input.Password prefix={<LockOutlined style={{ color: "#9CA3AF" }} />} placeholder="密码" style={{ borderRadius: 8, height: 48 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading} style={{ height: 48, borderRadius: 8, fontWeight: 500 }}>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
