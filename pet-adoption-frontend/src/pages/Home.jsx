import { useState, useEffect, useCallback } from "react";
import { Card, Input, Select, Row, Col, Tag, Button, Empty, Spin, Space, Pagination } from "antd";
import { SearchOutlined, EnvironmentOutlined, HeartOutlined, HeartFilled } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { getPetList, addFavorite, removeFavorite } from "../api";
const { Search } = Input;
const { Option } = Select;
const SPECIES_MAP = { cat: "猫咪", dog: "狗狗", other: "其他" };
const GENDER_MAP = { male: "弟弟", female: "妹妹" };
const AGE_MAP = { young: "幼年", adult: "成年", senior: "老年" };
const SIZE_MAP = { small: "小型", medium: "中型", large: "大型" };
const STATUS_MAP = { available: { text: "可领养", color: "#10B981" }, pending: { text: "待审核", color: "#F59E0B" }, adopted: { text: "已领养", color: "#9CA3AF" }, urgent: { text: "紧急", color: "#EF4444" } };
const SPECIES_COLOR = { dog: "#FF6B35", cat: "#3B82F6", other: "#8B5CF6" };
const GENDER_COLOR = { male: "#06B6D4", female: "#EC4899" };
const TYPE_TAGS = [{ value: "", label: "全部" }, { value: "dog", label: "🐕 狗狗" }, { value: "cat", label: "🐈 猫咪" }, { value: "other", label: "🐾 其他" }];
const AGE_TAGS = [{ value: "", label: "全部" }, { value: "young", label: "🌱 幼年" }, { value: "adult", label: "🌿 成年" }, { value: "senior", label: "🌳 老年" }];

export default function Home() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [species, setSpecies] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [favorites, setFavorites] = useState(new Set());

  const fetchPets = useCallback(() => {
    setLoading(true);
    const params = { page, pageSize };
    if (keyword) params.keyword = keyword;
    if (species) params.species = species;
    if (gender) params.gender = gender;
    if (age) params.age = age;
    getPetList(params)
      .then((res) => {
        const items = res.data && res.data.items ? res.data.items : (Array.isArray(res) ? res : []);
        const totalCount = res.data && res.data.total ? res.data.total : (res.total || 0);
        setPets(Array.isArray(items) ? items : []);
        setTotal(totalCount);
      })
      .catch(() => { setPets([]); setTotal(0); })
      .finally(() => setLoading(false));
  }, [keyword, species, gender, age, page, pageSize]);

  useEffect(() => { fetchPets(); }, [fetchPets]);

  const toggleFavorite = (petId, e) => {
    e && e.stopPropagation();
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    const isFav = favorites.has(petId);
    if (isFav) {
      removeFavorite(petId).catch(() => {});
      setFavorites((prev) => { const n = new Set(prev); n.delete(petId); return n; });
    } else {
      addFavorite(petId).catch(() => {});
      setFavorites((prev) => new Set(prev).add(petId));
    }
  };
  return (
    <div style={{ animation: "fadeIn 0.3s ease-out" }}>
      <div style={{ background: "linear-gradient(135deg, #FFF0EB 0%, #FFFBF7 100%)", borderRadius: 16, padding: "48px 40px", marginBottom: 24, textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "relative", zIndex: 1 }}>
          <h1 style={{ fontSize: 36, fontWeight: 700, color: "#1F2937", margin: "0 0 12px" }}>寻找你的专属伙伴</h1>
          <p style={{ fontSize: 16, color: "#4B5563", margin: "0 0 28px" }}>已有 <span style={{ color: "#FF6B35", fontWeight: 600 }}>{total || "2,847"}</span> 只可爱宠物找到新家</p>
          <Search placeholder="搜索宠物名称、品种..." allowClear size="large" prefix={<SearchOutlined style={{ color: "#9CA3AF" }} />} style={{ maxWidth: 480, margin: "0 auto" }} onSearch={(v) => { setKeyword(v); setPage(1); }} onChange={(e) => { if (!e.target.value) { setKeyword(""); setPage(1); } }} />
        </div>
        <div style={{ position: "absolute", top: -30, right: -30, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,107,53,0.08)" }} />
        <div style={{ position: "absolute", bottom: -20, left: 40, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,107,53,0.06)" }} />
      </div>
      <Card style={{ marginBottom: 20, borderRadius: 12, boxShadow: "0 1px 2px rgba(0,0,0,0.05)", border: "1px solid #E5E7EB" }} bodyStyle={{ padding: "16px 20px" }}>
        <Space wrap gap={12} align="center">
          <span style={{ color: "#4B5563", fontWeight: 500 }}>类型：</span>
          {TYPE_TAGS.map((t) => (
            <Button key={t.value} type={species === t.value ? "primary" : "default"} shape="round" size="small" onClick={() => { setSpecies(t.value); setPage(1); }} style={species === t.value ? {} : { background: "#F7F7F8", border: "none", color: "#4B5563" }}>{t.label}</Button>
          ))}
          <span style={{ color: "#4B5563", fontWeight: 500, marginLeft: 12 }}>性别：</span>
          <Select size="small" allowClear style={{ width: 100 }} placeholder="性别" value={gender || undefined} onChange={(v) => { setGender(v || ""); setPage(1); }}>
            <Option value="male">♂ 弟弟</Option>
            <Option value="female">♀ 妹妹</Option>
          </Select>
          <span style={{ color: "#4B5563", fontWeight: 500 }}>年龄：</span>
          {AGE_TAGS.map((t) => (
            <Button key={t.value} type={age === t.value ? "primary" : "default"} shape="round" size="small" onClick={() => { setAge(t.value); setPage(1); }} style={age === t.value ? {} : { background: "#F7F7F8", border: "none", color: "#4B5563" }}>{t.label}</Button>
          ))}
        </Space>
      </Card>
      {!loading && <div style={{ marginBottom: 12, color: "#4B5563", fontSize: 14 }}>共找到 <span style={{ color: "#FF6B35", fontWeight: 600 }}>{total}</span> 只待领养宠物</div>}
      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}><Spin size="large" /></div>
      ) : pets.length === 0 ? (
        <Empty description="暂无符合条件的宠物" style={{ marginTop: 60 }} />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {pets.map((pet) => {
              const status = STATUS_MAP[pet.status] || STATUS_MAP.available;
              const photos = pet.photos || [];
              const mainPhoto = photos[0] || "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop";
              return (
                <Col key={pet.id} xs={24} sm={12} md={8} lg={6}>
                  <Card hoverable onClick={() => navigate("/pet/" + pet.id)} style={{ borderRadius: 12, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.3s ease" }}
                    cover={<div style={{ position: "relative", height: 200, overflow: "hidden" }}>
                      <img alt={pet.name} src={mainPhoto} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop"; }} />
                      <div style={{ position: "absolute", top: 10, left: 10, background: status.color, color: "#fff", padding: "2px 10px", borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{status.text}</div>
                      <div onClick={(e) => toggleFavorite(pet.id, e)} style={{ position: "absolute", top: 10, right: 10, width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                        {favorites.has(pet.id) ? <HeartFilled style={{ color: "#EF4444", fontSize: 16 }} /> : <HeartOutlined style={{ color: "#9CA3AF", fontSize: 16 }} />}
                      </div>
                    </div>}
                  >
                    <div style={{ padding: "4px 0 0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <span style={{ fontSize: 18, fontWeight: 600, color: "#1F2937" }}>{pet.name}</span>
                        <Tag style={{ background: SPECIES_COLOR[pet.species] || "#8B5CF6", color: "#fff", border: "none", fontSize: 11, padding: "0 6px" }}>{SPECIES_MAP[pet.species] || pet.species}</Tag>
                        <Tag style={{ background: GENDER_COLOR[pet.gender] || "#6B7280", color: "#fff", border: "none", fontSize: 11, padding: "0 6px" }}>{(pet.gender === "male" ? "♂" : "♀") + " " + (GENDER_MAP[pet.gender] || pet.gender)}</Tag>
                      </div>
                      <div style={{ color: "#4B5563", fontSize: 13, marginBottom: 4 }}>
                        <Space size={4}>{pet.breed && <span>{pet.breed}</span>}{pet.age && <span>· {AGE_MAP[pet.age] || pet.age}</span>}{pet.size && <span>· {SIZE_MAP[pet.size] || pet.size}</span>}</Space>
                      </div>
                      {pet.rescueLocation && <div style={{ color: "#9CA3AF", fontSize: 12, marginBottom: 8 }}><Space size={4}><EnvironmentOutlined /><span>{pet.rescueLocation}</span></Space></div>}
                      {pet.rescuerName && <div style={{ color: "#9CA3AF", fontSize: 12, marginBottom: 10 }}>救助者：{pet.rescuerName}</div>}
                      <Link to={"/apply/" + pet.id} onClick={(e) => e.stopPropagation()}>
                        <Button type="primary" block size="small" style={{ borderRadius: 20, fontWeight: 500 }} disabled={pet.status !== "available"}>{pet.status === "available" ? "申请领养" : "不可申请"}</Button>
                      </Link>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
          {total > pageSize && <div style={{ textAlign: "center", marginTop: 32 }}><Pagination current={page} pageSize={pageSize} total={total} onChange={setPage} showSizeChanger={false} /></div>}
        </>
      )}
    </div>
  );
}
