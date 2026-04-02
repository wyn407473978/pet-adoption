import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Row, Col, Tag, Button, Space, Descriptions, Tabs, Spin, message, Carousel } from "antd";
import { EnvironmentOutlined, CalendarOutlined, ExperimentOutlined, HeartOutlined, HeartFilled } from "@ant-design/icons";
import { getPetDetail, addFavorite, removeFavorite } from "../api";

const STATUS_MAP = { available: { text: "可领养", color: "#10B981" }, pending: { text: "待审核", color: "#F59E0B" }, adopted: { text: "已领养", color: "#9CA3AF" }, urgent: { text: "紧急", color: "#EF4444" } };

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    getPetDetail(id).then((res) => {
      setPet(res.data || res);
    }).catch(() => {
      message.error("宠物不存在");
      navigate("/");
    }).finally(() => setLoading(false));
  }, [id]);

  const toggleFavorite = () => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    if (favorited) { removeFavorite(id).catch(() => {}); setFavorited(false); }
    else { addFavorite(id).catch(() => {}); setFavorited(true); }
  };

  if (loading) return <div style={{ textAlign: "center", padding: 80 }}><Spin size="large" /></div>;
  if (!pet) return null;

  const status = STATUS_MAP[pet.status] || STATUS_MAP.available;
  const photos = pet.photos && pet.photos.length > 0 ? pet.photos : ["https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&h=400&fit=crop"];
  const genderIcon = pet.gender === "male" ? "♂" : "♀";

  const tabItems = [
    { key: "story", label: "宠物故事", children: <div style={{ fontSize: 15, lineHeight: 1.8, color: "#4B5563" }}>{pet.story || "暂无故事描述"}</div> },
    { key: "health", label: "健康状况", children: <div style={{ lineHeight: 1.8 }}><p><strong>疫苗情况：</strong>{pet.vaccineStatus === "full" ? "已全部接种" : pet.vaccineStatus === "partial" ? "部分接种" : pet.vaccineStatus === "none" ? "未接种" : "不确定"}</p><p><strong>是否绝育：</strong>{pet.isNeutered ? "已绝育" : "未绝育 / 不确定"}</p></div> },
    { key: "requirements", label: "领养须知", children: <div style={{ lineHeight: 1.8, color: "#4B5563" }}>{pet.adoptionRequirements || "领养前请确保您有稳定住所和足够的时间陪伴宠物。"}</div> },
  ];

  return (
    <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <div style={{ position: "relative" }}>
            <Carousel dotsStyle={{ color: "#FF6B35" }} style={{ borderRadius: 12, overflow: "hidden" }}>
              {photos.map((url, i) => <div key={i}><img src={url} alt={pet.name} style={{ width: "100%", height: 400, objectFit: "cover", borderRadius: 12 }} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&h=400&fit=crop"; }} /></div>)}
            </Carousel>
            <div style={{ position: "absolute", top: 12, left: 12, background: status.color, color: "#fff", padding: "4px 12px", borderRadius: 4, fontSize: 13, fontWeight: 500 }}>{status.text}</div>
            <Button onClick={toggleFavorite} icon={favorited ? <HeartFilled style={{ color: "#EF4444" }} /> : <HeartOutlined />} style={{ position: "absolute", top: 12, right: 12, borderRadius: "50%", width: 40, height: 40 }} />
          </div>
        </Col>
        <Col xs={24} md={12}>
          <div style={{ padding: "8px 0" }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1F2937", margin: "0 0 16px" }}>{pet.name} <span style={{ fontSize: 18, color: "#9CA3AF" }}>{genderIcon}</span></h1>
            <Space wrap gap={8} style={{ marginBottom: 20 }}>
              {pet.breed && <Tag style={{ background: "#F7F7F8", color: "#4B5563", border: "none", fontSize: 13, padding: "4px 12px", borderRadius: 16 }}>{pet.breed}</Tag>}
              {pet.age && <Tag style={{ background: "#F7F7F8", color: "#4B5563", border: "none", fontSize: 13, padding: "4px 12px", borderRadius: 16 }}>{pet.age === "young" ? "幼年" : pet.age === "adult" ? "成年" : pet.age === "senior" ? "老年" : pet.age}</Tag>}
              {pet.size && <Tag style={{ background: "#F7F7F8", color: "#4B5563", border: "none", fontSize: 13, padding: "4px 12px", borderRadius: 16 }}>{pet.size === "small" ? "小型" : pet.size === "medium" ? "中型" : pet.size === "large" ? "大型" : pet.size}</Tag>}
            </Space>
            <Descriptions column={1} style={{ marginBottom: 24 }}>
              {pet.rescueLocation && <Descriptions.Item label={<Space><EnvironmentOutlined style={{ color: "#FF6B35" }} />救助地点</Space>}>{pet.rescueLocation}</Descriptions.Item>}
              {pet.vaccineStatus && <Descriptions.Item label={<Space><ExperimentOutlined style={{ color: "#FF6B35" }} />疫苗情况</Space>}>{pet.vaccineStatus === "full" ? "已全部接种" : pet.vaccineStatus === "partial" ? "部分接种" : pet.vaccineStatus === "none" ? "未接种" : "不确定"}</Descriptions.Item>}
              <Descriptions.Item label="是否绝育">{pet.isNeutered ? "已绝育" : "未绝育 / 不确定"}</Descriptions.Item>
              {pet.coatColor && <Descriptions.Item label="毛色">{pet.coatColor}</Descriptions.Item>}
              {pet.rescuerName && <Descriptions.Item label="救助者">{pet.rescuerName}</Descriptions.Item>}
            </Descriptions>
            {pet.status === "available" && localStorage.getItem("token") ? (
              <Button type="primary" size="large" block style={{ height: 48, borderRadius: 24, fontSize: 16, fontWeight: 600 }} onClick={() => navigate("/apply/" + id)}>申请领养</Button>
            ) : pet.status !== "available" ? (
              <Button size="large" block disabled style={{ height: 48, borderRadius: 24 }}>当前不可申请</Button>
            ) : (
              <Button size="large" block style={{ height: 48, borderRadius: 24 }} onClick={() => navigate("/login")}>登录后申请领养</Button>
            )}
          </div>
        </Col>
      </Row>
      <Card style={{ marginTop: 24, borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <Tabs items={tabItems} />
      </Card>
    </div>
  );
}
