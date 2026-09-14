/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from './utils/api';

import Navbar from './components/Navbar/Navbar';
import SubNavbar from './components/Navbar/SubNavbar';
import Menu from './components/Menu/Menu';
import HeroSection from './components/HeroSection/HeroSection';
import ProductList from './components/ProductGrid/ProductList';
import Footer from './components/Footer/Footer';

import ProductDetails from './pages/ProductDetails/ProductDetails';
import MyShops from './pages/MyShops';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import SellerDashboard from './pages/SellerDashboard';
import CategoriesPage from './pages/CategoriesPage';
import DeliveryPage from './pages/DeliveryPage';
import AdminPage from './pages/AdminPage';
import CustomerServicePage from './pages/CustomerServicePage';
import JobsPage from './pages/JobsPage';
import SecurityPolicyPage from './pages/SecurityPolicyPage';
import DailyOrderPage from './pages/DailyOrderPage';
import AboutPage from './pages/AboutPage/AboutPage';
import MobileNav from './components/MobileNav/MobileNav';
import SearchPage from './pages/SearchPage';
import AuthPage from './pages/AuthPage';
import ShopDetailPage from './pages/ShopDetailPage';
import BusinessPage from './pages/BusinessPage';

import { setHyperlocalLocation, fetchCurrentUserAsync } from './features/auth/authSlice';
import { fetchProducts, setProducts, setLoading, setError } from './features/products/productsSlice';

import { Routes, Route } from 'react-router-dom';

export default function App() {
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((s) => s.auth?.sidebarOpen ?? false);
  const productsItems = useSelector((s) => s.products?.items ?? []);

  const didInit = useRef(false);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    // Restore Auth State if token exists
    const token = window.localStorage.getItem('token');
    if (token) {
      dispatch(fetchCurrentUserAsync());
    }

    dispatch(fetchProducts());

    if (!window.navigator?.geolocation) return;

    dispatch(setLoading(true));

    window.navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
              latitude
            )}&lon=${encodeURIComponent(longitude)}`
          );
          const geoData = await geoRes.json();

          const pincode = geoData?.address?.postcode || '';
          const city =
            geoData?.address?.city || geoData?.address?.town || geoData?.address?.village || '';
          const formattedAddress = geoData?.display_name || '';

          dispatch(
            setHyperlocalLocation({
              address: formattedAddress || (pincode ? pincode : ''),
              coordinates: [Number(longitude), Number(latitude)],
            })
          );

          if (token) {
            // Fixed base URL duplicate path bug
            await api.put('/user/update-location', {
              pincode,
              city,
              coordinates: [Number(longitude), Number(latitude)],
              formattedAddress,
            });
          }

          const prodRes = await api.get(
            `/products/nearby?pincode=${encodeURIComponent(pincode)}`
          );

          dispatch(setProducts(prodRes?.data?.items ?? []));
          dispatch(setError(''));
        } catch (err) {
          console.error('Hyperlocal sync failed', err);
          dispatch(setError(err?.message || 'Hyperlocal sync failed'));
        } finally {
          dispatch(setLoading(false));
        }
      },
      (error) => {
        console.log('Location access denied or error occurred', error);
        dispatch(setLoading(false));
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }, [dispatch]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--x-bg)' }}>
      <Navbar />
      <SubNavbar />
      <Menu sidebarOpen={sidebarOpen} />

      <main style={{ flex: 1, minWidth: 0 }}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HeroSection />
                <ProductList products={productsItems} />
              </>
            }
          />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/my-shops" element={<MyShops />} />
          <Route path="/shop/:id" element={<ShopDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/customer-service" element={<CustomerServicePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/security-policy" element={<SecurityPolicyPage />} />
          <Route path="/daily-order" element={<DailyOrderPage />} />
          <Route path="/daily-orders" element={<DailyOrderPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/forgot-password" element={<AuthPage mode="login" />} />
          <Route path="/become-seller" element={<BusinessPage title="Become a seller" eyebrow="SELLER PROGRAM" summary="Launch a storefront, verify your business, and start selling locally with XSTORE." items={[{ title: 'Seller onboarding', description: 'Create your business profile, upload KYC, and complete verification before listing products.' }, { title: 'Local fulfillment', description: 'Manage your product catalog, stock, pricing, and daily order visibility from one place.' }, { title: 'Payments & settlements', description: 'Track payouts, manage delivery fees, and keep your sales record accurate with transparent reporting.' }]} cta={{ label: 'Go to seller dashboard', to: '/seller' }} />} />
          <Route path="/careers" element={<BusinessPage title="Careers at XSTORE" eyebrow="CAREERS" summary="Build the next generation of neighborhood commerce with a product, operations, and growth team." items={[{ title: 'Operations', description: 'Support local fulfillment, customer experience, and delivery coordination across markets.' }, { title: 'Product', description: 'Design better marketplace experiences for buyers, sellers, and partners.' }, { title: 'Growth', description: 'Connect local businesses with more discovery opportunities and stronger customer reach.' }]} cta={{ label: 'View jobs', to: '/jobs' }} />} />
          <Route path="/press" element={<BusinessPage title="Press & updates" eyebrow="PRESS" summary="Read about product stories, business updates, and how XSTORE is growing neighborhood commerce." items={[{ title: 'Business launch', description: 'XSTORE is building a digital commerce platform for nearby businesses and growing communities.' }, { title: 'Local-first commerce', description: 'The platform improves product discovery, operations, and digital reach without losing local trust.' }, { title: 'Growth roadmap', description: 'Each release expands access for sellers, buyers, and partner networks in a measured way.' }]} />} />
          <Route path="/reviews" element={<BusinessPage title="Customer reviews" eyebrow="REVIEWS" summary="People rely on XSTORE for smoother shopping experiences, better discovery, and local convenience." items={[{ title: 'Fast local service', description: 'Customers appreciate quicker discovery and a clearer path to everyday essentials.' }, { title: 'Trustworthy platform', description: 'Local sellers value consistent product visibility and transparent tools.' }, { title: 'Made for daily life', description: 'The experience is designed around convenience, reliability, and real household needs.' }]} />} />
          <Route path="/affiliate" element={<BusinessPage title="Affiliate program" eyebrow="PARTNERS" summary="Grow with XSTORE by sharing discovery, local business reach, and high-converting commerce experiences." items={[{ title: 'Referrals', description: 'Drive more shoppers to local stores and feature discoverable products from trusted partners.' }, { title: 'Performance', description: 'Track your referrals, traffic, and engagement in a transparent marketplace model.' }, { title: 'Partner support', description: 'Use outbound campaigns and local commerce connectors to scale outreach.' }]} />} />
          <Route path="/help" element={<BusinessPage title="Help center" eyebrow="HELP" summary="Find support for orders, delivery updates, account issues, and seller operations." items={[{ title: 'Orders', description: 'Follow payment, order creation, delivery updates, and returns in a consistent flow.' }, { title: 'Seller help', description: 'Learn how to list products, manage stock, and respond to customer demand.' }, { title: 'Support desk', description: 'Open a ticket for service issues, account access, or operational questions.' }]} cta={{ label: 'Contact support', to: '/customer-service' }} />} />
          <Route path="/returns" element={<BusinessPage title="Returns & refunds" eyebrow="RETURNS" summary="Return requests are reviewed by business rules, eligibility checks, and review stages before a final decision." items={[{ title: 'Eligibility review', description: 'Order conditions, product type, and issue conditions are checked before a request proceeds.' }, { title: 'Review workflow', description: 'Sellers or admins review the request and decide whether to approve or reject it.' }, { title: 'Final settlement', description: 'Approved refunds follow transparent financial records and status updates.' }]} cta={{ label: 'Customer service', to: '/customer-service' }} />} />
          <Route path="/track-order" element={<BusinessPage title="Track order" eyebrow="TRACKING" summary="Monitor active orders, pickup readiness, and delivery progress from the order screen." items={[{ title: 'Order status', description: 'View statuses such as confirmed, preparing, ready for pickup, and out for delivery.' }, { title: 'Delivery visibility', description: 'Check pickup or delivery timing, partner updates, and current progress.' }, { title: 'Support', description: 'Raise issues or request help if the process is delayed or needs review.' }]} cta={{ label: 'Open orders', to: '/orders' }} />} />
          <Route path="/contact" element={<BusinessPage title="Contact us" eyebrow="CONTACT" summary="Reach the XSTORE support and operations team for orders, business inquiries, or marketplace support." items={[{ title: 'Customer support', description: 'Resolve order, account, payment, or delivery concerns through the help center.' }, { title: 'Sales & partnerships', description: 'Partner with XSTORE for local commerce growth, seller onboarding, and retail visibility.' }, { title: 'Operations', description: 'Coordinate fulfillment, logistics, and service quality across your area.' }]} cta={{ label: 'Customer service', to: '/customer-service' }} />} />
          <Route path="/security" element={<BusinessPage title="Security" eyebrow="SECURITY" summary="XSTORE maintains secure authentication, payment checks, authorization policies, and audit-ready operational controls." items={[{ title: 'Authentication', description: 'Passwords are hashed and protected behind server-side validation and role checks.' }, { title: 'Authorization', description: 'Sensitive actions are restricted to permitted roles and validated on the backend.' }, { title: 'Risk controls', description: 'Marketplace workflows include payment verification, audit logs, and guardrails against duplicate actions.' }]} cta={{ label: 'Policy center', to: '/security-policy' }} />} />
          <Route path="/terms" element={<BusinessPage title="Terms of use" eyebrow="TERMS" summary="These terms describe the marketplace rules, responsibilities, and digital commerce usage expectations for users." items={[{ title: 'Account use', description: 'Users agree to maintain accurate account information and use marketplace services lawfully.' }, { title: 'Marketplace operations', description: 'Orders, listings, delivery, and support workflows are governed by XSTORE policies and operational rules.' }, { title: 'Business risk', description: 'Information may change as products, markets, and operational policies evolve.' }]} cta={{ label: 'Policy center', to: '/security-policy' }} />} />
          <Route path="/privacy" element={<BusinessPage title="Privacy policy" eyebrow="PRIVACY" summary="XSTORE handles account data, order data, delivery information, and support records responsibly and transparently." items={[{ title: 'Personal data', description: 'The platform stores only necessary account and fulfillment information for service delivery.' }, { title: 'Data use', description: 'Usage data supports discovery, support, and operational performance while remaining limited to business needs.' }, { title: 'Controls', description: 'Users can update preferences, location details, and account information using supported platform flows.' }]} cta={{ label: 'Policy center', to: '/security-policy' }} />} />
          <Route path="/cookies" element={<BusinessPage title="Cookie policy" eyebrow="COOKIES" summary="Cookies and local storage help with session continuity, product discovery, and secure marketplace operations." items={[{ title: 'Essential cookies', description: 'Support login sessions, authorization, and secure access to marketplace tools.' }, { title: 'Experience cookies', description: 'Improve product relevance, browsing behavior, and local recommendations with consent-based usage.' }, { title: 'Transparency', description: 'Usage is aligned with platform policy and updated according to business or legal review.' }]} cta={{ label: 'Policy center', to: '/security-policy' }} />} />
        </Routes>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}