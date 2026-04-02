import { useState } from "react";
import { Card, Form, Input, Select, Upload, Button, message, Row, Col, Radio, Space, Modal } from "antd";
import { PlusOutlined, UploadOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { createPet } from "../api";

const { TextArea } = Input;
const { Option } = Select;

export default function PublishPet() {
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState([]);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) { message.error("只能上传图片"); return false; }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) { message.error("图片不能超过5MB"); return false; }
    if (fileList.length >= 9) { message.error("最多上传9张图片"); return false; }
    setFileList((prev) => [...prev, file]);
    return false;
  };

  const handlePreview = (file) => {
    setPreviewImage(file.url || URL.createObjectURL(file.originFileObj));
    setPreviewVisible(true);
  };

  const handleRemove = (file) => {
    setFileList((prev) => prev.filter(f => f !== file));
  };

  const onFinish = async (values) => {
    if (fileList.length === 0) { message.error("请至少上传一张宠物照片"); return; }
    setLoading(true);
    const formData = new FormData();
    Object.keys(values).forEach(k => formData.append(k, values[k]));
    fileList.forEach(f => formData.append("photos", f));
    try {
      await createPet(values);
      message.success("宠物发布成功！");
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      message.error(err || "发布失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={<span style={{ fontSize: 18, fontWeight: 600 }}>发布待领养宠物</span>} extra={<Button onClick={() => navigate("/")}>返回首页</Button>} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ gender: "male", vaccinated: false, neutered: false }}>
        <Form.Item label="宠物照片（最多9张）" required>
          <Upload listType="picture-card" beforeUpload={beforeUpload} onPreview={handlePreview} onRemove={handleRemove} fileList={fileList} maxCount={9}>
            {fileList.length < 9 && <div><PlusOutlined /><div style={{ marginTop: 8, fontSize: 12 }}>上传图片</div></div>}
          </Upload>
        </Form.Item>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="name" label="宠物名字" rules={[{ required: true, message: "请输入宠物名字" }]}><Input placeholder="如：豆豆、咪咪" style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="species" label="宠物类型" rules={[{ required: true }]}><Select placeholder="选择类型" style={{ borderRadius: 8 }}><Option value="dog">🐕 狗狗</Option><Option value="cat">🐈 猫咪</Option><Option value="other">🐾 其他</Option></Select></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="breed" label="品种" rules={[{ required: true, message: "请输入品种" }]}><Input placeholder="如：中华田园犬、英短" style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="gender" label="性别" rules={[{ required: true }]}><Radio.Group><Radio value="male">♂ 弟弟</Radio><Radio value="female">♀ 妹妹</Radio></Radio.Group></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="age" label="年龄阶段" rules={[{ required: true }]}><Select placeholder="选择年龄" style={{ borderRadius: 8 }}><Option value="young">幼年</Option><Option value="adult">成年</Option><Option value="senior">老年</Option></Select></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="size" label="体型" rules={[{ required: true }]}><Select placeholder="选择体型" style={{ borderRadius: 8 }}><Option value="small">小型</Option><Option value="medium">中型</Option><Option value="large">大型</Option></Select></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="coatColor" label="毛色"><Input placeholder="如：白色、橘色" style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="rescueLocation" label="救助地点" rules={[{ required: true }]}><Input prefix={<span>📍</span>} placeholder="如：北京市朝阳区" style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="已接种疫苗" name="vaccineStatus"><Select placeholder="选择疫苗情况" style={{ borderRadius: 8 }}><Option value="full">已全部接种</Option><Option value="partial">部分接种</Option><Option value="none">未接种</Option><Option value="unknown">不确定</Option></Select></Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="是否绝育" name="isNeutered" valuePropName="checked"><Radio.Group><Radio value={true}>是</Radio><Radio value={false}>否 / 不确定</Radio></Radio.Group></Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="story" label="宠物故事" rules={[{ required: true, message: "请描述宠物故事" }]}><TextArea rows={4} placeholder="描述宠物是怎么来到你身边的，有什么特别的经历或故事..." style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="adoptionRequirements" label="领养条件"><TextArea rows={3} placeholder="对领养人的要求，如：有稳定住所、接受回访等" style={{ borderRadius: 8 }} /></Form.Item>
          </Col>
        </Row>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading} size="large" style={{ borderRadius: 8 }}>确认发布</Button>
          <Button onClick={() => navigate("/")} size="large" style={{ borderRadius: 8 }}>取消</Button>
        </Space>
      </Form>
      <Modal open={previewVisible} footer={null} onCancel={() => setPreviewVisible(false)}>
        <img alt="preview" style={{ width: "100%" }} src={previewImage} />
      </Modal>
    </Card>
  );
}
