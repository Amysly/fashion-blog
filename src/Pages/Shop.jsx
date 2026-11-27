import React, { useState, useEffect } from 'react';
import { getProducts } from '../api/Product';
import { Link } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { HiOutlineShoppingBag } from "react-icons/hi";

const Shop = ({ limit }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const formatUSD = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

  const displayedProducts = limit ? products.slice(0, limit) : products;
  if (loading) {
      return (
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-section-gap">
          <Spinner label="Loading Product......" />
        </div>
      );
    }
  
    if (error) {
      return (
           <div className="text-center py-12">
            <p className="text-on-surface-variant font-label-caps">
              NO PRODUCTS AVAILABLE AT THIS TIME.
            </p>
          </div>
      );
    }

    if (displayedProducts.length === 0  ) {
      return (
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-section-gap text-center">
          <p className="text-on-surface-variant font-label-caps">
              NO PRODUCTS AVAILABLE AT THIS TIME.
            </p>
        </div>
      );
    }

  return (
    <div>
      <section className="max-w-[1200px] mx-auto  px-margin-mobile md:px-margin-desktop py-section-gap border-t border-outline-variant/30">
        <div className="text-center mb-16">
          <span className="text-secondary font-label-caps text-label-small md:text-label-caps  tracking-[0.2em]">
            ESSENTIAL PIECES
          </span>
          <h3 className="font-headline-md text-headline-sm md:text-headline-md mt-4">
            Shop the Look
          </h3>
        </div>

        

       

       
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
            {displayedProducts.map((product) => {
              const slug = product.slug;
              const title = product.name;
              const price = typeof product.price === 'number' ? formatUSD(product.price) : product.price;
              const imageSrc = product.image || product.images;
               const hasExternalLink = product.externalLink 

              return (
                <div key={slug} className="text-center group">
                  <div className="aspect-[4/4] bg-surface-variant/20 rounded-xl overflow-hidden mb-6">
                    <Link to={`/product/${slug}`}>
                      <img
                        className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-700"
                        src={imageSrc}
                        alt={title}
                      />
                    </Link>
                  </div>
                  <p className="font-label-caps text-label-small md:text-label-caps 
                  tracking-widest text-on-surface line-clamp-1">
                  {title}
                </p>
                  <p className="text-secondary mt-1 font-body-sm md:font-body-md">
                     {price}
                  </p>
                 
                  <a
                  href={hasExternalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-md bg-primary px-6 py-2 text-[10px] font-label-caps tracking-widest text-on-primary delicate-shadow"
                >
                  SHOP <HiOutlineShoppingBag className="text-[14px]" />
                </a>
                </div>
              );
            })}
          </div>
      

        {limit && products.length > limit && (
          <div className="text-center mt-8">
            <Link
              to="/shop"
              className="inline-block border border-primary text-primary px-8 py-3 rounded-lg font-label-caps text-xs tracking-widest uppercase hover:bg-primary hover:text-on-primary transition-colors"
            >
              View All Products
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Shop;