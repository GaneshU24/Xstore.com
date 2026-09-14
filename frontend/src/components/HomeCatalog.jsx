import React, { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';


import ProductCard from './ProductRecommendations/ProductCard.jsx';

const PINCODE = '411089';



function safeArray(x) {  return Array.isArray(x) ? x : [];
}

export default function HomeCatalog() {
  ;
  const [loading, setLoading] = useState(false);

  const [nearbyItems, setNearbyItems] = useState([]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {   
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/products/nearby?pincode=${encodeURIComponent(PINCODE)}`);
        console.log('API Raw Response:', res?.data);

        const productItems = res?.data?.items || [];
        if (!cancelled) setNearbyItems(safeArray(productItems));
      } catch (err) {
        console.log('API Error:', err);
        if (!cancelled) setNearbyItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const recommendedProducts = useMemo(() => safeArray(nearbyItems).slice(0, 8), [nearbyItems]);

  const trendingProducts = useMemo(() => {
    const items = safeArray(nearbyItems).slice();
    items.sort(
      (a, b) => (Number(b?.geoTrendScore) || 0) - (Number(a?.geoTrendScore) || 0)
    );
    return items.slice(0, 8);

  }, [nearbyItems]);

  return (
    <section className="_Xstore_homeRoot_$4h8p1_1__ px-4">
      <div className="mx-auto max-w-7xl">
        <div className="_Xstore_homeContent_$8d2p0_1__ mt-2">
          <div className="_Xstore_homeRow_$9x1c7_1__">
            <h2 className="text-sm font-extrabold text-slate-50 mb-3">Recommended for You</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recommendedProducts &&
                recommendedProducts.map((p) => (

                  <ProductCard key={p?._id ?? p?.id} product={p} />
                ))}


            </div>


          </div>

          <div className="_Xstore_homeRow_$9x1c7_1__ mt-6">
            <h2 className="text-sm font-extrabold text-slate-50 mb-3">Trending Near You</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trendingProducts &&
                trendingProducts.map((p) => (
                  <ProductCard key={p?._id ?? p?.id} product={p} />

))}
            </div>
          </div>

          {loading ? (
            <div className="mt-6 text-xs font-semibold text-slate-400">Loading...</div>

) : null}
        </div>
      </div>
    </section>
  );


}

