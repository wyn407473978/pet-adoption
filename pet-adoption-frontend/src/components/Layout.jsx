import { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Avatar, Dropdown, Space, Drawer, Button } from "antd";
import { HomeOutlined, PlusOutlined, UserOutlined, HeartOutlined, FileTextOutlined, LogoutOutlined, MenuOutlined } from "@ant-design/icons";
import { getMe } from "../api";

const { Header, Content } = Layout;

export default function LayoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      getMe().then((res) => setUser(res.data || res)).catch(() => {});
    }
  }, [token]);

  const navItems = [
    { key: "/", label: <Link to="/">首页</Link> },
    { key: "/profile", label: <Link to="/profile">我的申请</Link> },
  ];

  const userMenu = {
    items: [
      { key: "/profile", label: <Link to="/profile">个人中心</Link>, icon: <UserOutlined /> },
      { key: "/my-pets", label: <Link to="/my-pets">我的发布</Link>, icon: <FileTextOutlined /> },
      { type: "divider" },
      { key: "logout", label: "退出登录", icon: <LogoutOutlined />, danger: true, onClick: () => { localStorage.removeItem("token"); setUser(null); navigate("/"); } }
    ],
  };

  const currentKey = location.pathname === "/" ? "/" : "/" + location.pathname.split("/")[1];

  return (
    <Layout style={{ minHeight: "100vh", background: "#FFFBF7" }}>
      <Header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", padding: "0 24px", height: "64px", borderBottom: "1px solid #E5E7EB" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#FF6B35" /><path d="M10 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="13" r="1.5" fill="#fff" /><circle cx="20" cy="13" r="1.5" fill="#fff" /><path d="M13 18c0 0 1.5 2 3 2s3-2 3-2" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#1F2937", letterSpacing: "-0.5px" }}>毛孩子领养平台</span>
        </Link>
        <div className="desktop-menu" style={{ flex: 1, marginLeft: 32, display: "flex", alignItems: "center" }}>
          <Menu mode="horizontal" selectedKeys={[currentKey]} items={navItems} style={{ border: "none", background: "transparent", minWidth: 200 }} />
          <div style={{ flex: 1 }} />
          <Space size="middle" className="desktop-nav-right">
            <Link to="/publish"><Button type="primary" icon={<PlusOutlined />} style={{ borderRadius: 24 }}>发布宠物</Button></Link>
            {token ? (
              <Dropdown menu={userMenu} placement="bottomRight" trigger={["click"]}>
                <Space style={{ cursor: "pointer", padding: "4px 8px", borderRadius: 8, transition: "background 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#F7F7F8"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <Avatar size={36} style={{ background: "#FF6B35", flexShrink: 0 }} icon={<UserOutlined />} />
                  <span style={{ color: "#4B5563", fontWeight: 500 }}>{user && user.name ? user.name : (user && user.phone ? user.phone.slice(0,3) + "****" + user.phone.slice(-4) : "用户")}</span>
                </Space>
              </Dropdown>
            ) : (
              <Space size={12}>
                <Link to="/login"><Button ghost type="primary" style={{ borderRadius: 8 }}>登录</Button></Link>
                <Link to="/register"><Button type="primary" style={{ borderRadius: 8 }}>注册</Button></Link>
              </Space>
            )}
          </Space>
        </div>
        <Button className="mobile-menu-btn" icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} style={{ display: "none", border: "none" }} />
      </Header>

      <Drawer title="导航菜单" placement="right" onClose={() => setDrawerOpen(false)} open={drawerOpen} styles={{ body: { padding: 0 } }}>
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #E5E7EB" }}>
          {token ? (
            <Space>
              <Avatar size={48} style={{ background: "#FF6B35" }} icon={<UserOutlined />} />
              <div><div style={{ fontWeight: 600 }}>{user && user.name ? user.name : "用户"}</div><div style={{ color: "#9CA3AF", fontSize: 12 }}>欢迎回来</div></div>
            </Space>
          ) : (
            <Space>
              <Link to="/login" onClick={() => setDrawerOpen(false)}><Button>登录</Button></Link>
              <Link to="/register" onClick={() => setDrawerOpen(false)}><Button type="primary">注册</Button></Link>
            </Space>
          )}
        </div>
        <Menu mode="inline" selectedKeys={[currentKey]} style={{ border: "none" }}>
          <Menu.Item key="/" icon={<HomeOutlined />} onClick={() => setDrawerOpen(false)}><Link to="/">首页</Link></Menu.Item>
          <Menu.Item key="/profile" icon={<HeartOutlined />} onClick={() => setDrawerOpen(false)}><Link to="/profile">我的申请</Link></Menu.Item>
          <Menu.Item key="/my-pets" icon={<FileTextOutlined />} onClick={() => setDrawerOpen(false)}><Link to="/my-pets">我的发布</Link></Menu.Item>
          <Menu.Item key="/publish" icon={<PlusOutlined />} onClick={() => setDrawerOpen(false)}><Link to="/publish">发布宠物</Link></Menu.Item>
          {token && <Menu.Item key="logout" icon={<LogoutOutlined />} danger onClick={() => { localStorage.removeItem("token"); setDrawerOpen(false); navigate("/"); }}>退出登录</Menu.Item>}
        </Menu>
      </Drawer>

      <Content style={{ marginTop: 64, background: "#FFFBF7", minHeight: "calc(100vh - 64px)" }}>
        <div className="page-container">
          <Outlet />
        </div>
      </Content>

      <style>{`
        @media (max-width: 768px) {
          .desktop-menu .desktop-nav-right { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .desktop-menu { display: none !important; }
        }
        @media (min-width: 769px) {
          .desktop-menu { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </Layout>
  );
}