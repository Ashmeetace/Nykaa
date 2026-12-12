import { Check, Heart, Minus, Plus, ShieldCheck, Sparkles, Star, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatINR } from '../data/catalog';
import { Product, ProductReview } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  initialVariantId?: string;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product, variantId: string, variantLabel: string, quantity: number) => void;
  onAddReview: (productId: string, review: ProductReview) => void;
  onSearchIngredient?: (ingredientName: string) => void;
}

export function ProductDetailModal({
  product,
  initialVariantId,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
  onAddReview,
  onSearchIngredient,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [imgFailed, setImgFailed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review submission state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [reviewerRating, setReviewerRating] = useState(5);
  const [reviewerComment, setReviewerComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(initialVariantId || product.variants[0].id);
      setImgFailed(false);
      setQuantity(1);
      setActiveTab('details');
      setAddedFeedback(false);
      setReviewSubmitted(false);
    }
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const savingsPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleAdd = () => {
    onAddToBag(product, selectedVariant.id, selectedVariant.label, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewerComment.trim()) return;
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      author: reviewerName.trim(),
      city: reviewerCity.trim() || 'India',
      rating: reviewerRating,
      date: 'December 2026',
      shadeOrVariant: selectedVariant.label,
      comment: reviewerComment.trim(),
    };
    onAddReview(product.id, newReview);
    setReviewerName('');
    setReviewerCity('');
    setReviewerComment('');
    setReviewerRating(5);
    setReviewSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-8 bg-[#181416]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-product-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-full sm:max-h-[90vh] bg-[#FAF8F7] sm:rounded-2xl border border-[#E8E1E2] shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product detail view"
          className="sticky top-4 float-right mr-4 mt-4 z-20 w-10 h-10 rounded-full bg-white border border-[#E8E1E2] flex items-center justify-center text-[#181416] hover:border-[#D91464] transition-colors focus-visible:outline-2 focus-visible:outline-[#D91464]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Sticky Gallery Column */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:sticky lg:top-0 lg:self-start">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E8E1E2] bg-[#F3EFEF]">
              {!imgFailed && product.image ? (
                <img
                  src={product.image}
                  alt={`${product.name} — ${product.subCategory}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F7F3F3] to-[#ECE5E6]">
                  <Sparkles className="w-8 h-8 text-[#D91464] mb-2" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5E5458]">
                    {product.subCategory}
                  </p>
                  <p className="text-base font-medium text-[#181416] mt-1">{product.name}</p>
                </div>
              )}
            </div>

            {/* Structured Formulation Snapshot */}
            <div className="mt-4 divide-y divide-[#E8E1E2] bg-white rounded-xl border border-[#E8E1E2] px-4">
              <div className="py-3 flex items-baseline justify-between gap-4 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#5E5458] shrink-0">
                  Suitable For
                </span>
                <span className="text-[#181416] text-right">{product.suitableTypes}</span>
              </div>
              {product.texture && (
                <div className="py-3 flex items-baseline justify-between gap-4 text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#5E5458] shrink-0">
                    Texture
                  </span>
                  <span className="text-[#181416] text-right">{product.texture}</span>
                </div>
              )}
              <div className="py-3 flex items-baseline justify-between gap-4 text-xs tabular-nums">
                <span className="font-semibold uppercase tracking-wider text-[#5E5458] shrink-0">
                  Reference ID
                </span>
                <span className="text-[#181416] font-medium">{product.docId}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[#5E5458]">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white border border-[#E8E1E2]">
                <ShieldCheck className="w-4 h-4 text-[#D91464] shrink-0" aria-hidden="true" />
                <span>Patch-Test Recommended</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-white border border-[#E8E1E2]">
                <Truck className="w-4 h-4 text-[#D91464] shrink-0" aria-hidden="true" />
                <span>Free Shipping above ₹999</span>
              </div>
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:pl-2 flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5E5458]">
              {product.category} · {product.subCategory} · {product.docId}
            </p>

            <h2
              id="pdp-product-title"
              className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#181416] leading-tight"
            >
              {product.name}
            </h2>

            {product.collections.length > 0 && (
              <p className="mt-2 text-xs text-[#D91464] font-medium">
                Edits: {product.collections.join(' · ')}
              </p>
            )}

            <div className="mt-3 flex items-center gap-2 text-sm text-[#5E5458] tabular-nums">
              <div className="flex items-center gap-1 text-[#181416] font-semibold">
                <Star className="w-4 h-4 fill-[#181416] text-[#181416]" aria-hidden="true" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="underline underline-offset-4 hover:text-[#D91464] transition-colors"
              >
                {product.reviewCount.toLocaleString('en-IN')} verified ratings & reviews
              </button>
            </div>

            <div className="mt-5 pb-5 border-b border-[#E8E1E2] flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-bold text-[#181416]">
                {formatINR(product.price)}
              </span>
              {savingsPct > 0 && (
                <>
                  <span className="text-sm text-[#5E5458] line-through">
                    MRP {formatINR(product.mrp)}
                  </span>
                  <span className="text-xs font-semibold text-[#D91464]">
                    Save {savingsPct}%
                  </span>
                </>
              )}
              <span className="text-xs text-[#5E5458] ml-auto">Incl. of all taxes</span>
            </div>

            {/* Pack Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold uppercase tracking-wider text-[#5E5458]">
                  Pack Size
                </span>
                <span className="font-medium text-[#181416]">{selectedVariant.label}</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        isActive
                          ? 'border-[#181416] bg-white text-[#181416] shadow-xs'
                          : 'border-[#E8E1E2] bg-[#F3EFEF]/60 text-[#5E5458] hover:border-[#181416]/40 hover:text-[#181416]'
                      }`}
                    >
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#DED5D7] bg-white rounded-lg h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-[#5E5458] hover:text-[#181416] transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-[#5E5458] hover:text-[#181416] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 min-w-[180px] h-11 px-6 rounded-lg text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap ${
                  addedFeedback ? 'bg-[#181416]' : 'bg-[#D91464] hover:bg-[#B50F52]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    Add to Bag · {formatINR(product.price * quantity)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from saved' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className="w-11 h-11 rounded-lg border border-[#DED5D7] bg-white flex items-center justify-center text-[#181416] hover:border-[#D91464] transition-colors shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#D91464] text-[#D91464]' : 'text-[#5E5458]'
                  }`}
                />
              </button>
            </div>

            {/* Segmented Details / Reviews Tabs */}
            <div className="mt-8 border-t border-[#E8E1E2] pt-5">
              <div className="inline-flex p-1 bg-[#F3EFEF] rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'details'
                      ? 'bg-white text-[#181416] shadow-xs'
                      : 'text-[#5E5458] hover:text-[#181416]'
                  }`}
                >
                  Formulation & Usage
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    activeTab === 'reviews'
                      ? 'bg-white text-[#181416] shadow-xs'
                      : 'text-[#5E5458] hover:text-[#181416]'
                  }`}
                >
                  Customer Reviews ({product.reviews.length})
                </button>
              </div>

              {activeTab === 'details' ? (
                <div className="space-y-4 text-sm text-[#5E5458] leading-relaxed">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1.5">
                      Benefits
                    </h4>
                    <p className="text-[#181416]">{product.tagline}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1.5">
                      Key Ingredients
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      {product.keyActives.map((active, idx) => (
                        <span key={`${active}-${idx}`} className="inline-flex items-center gap-2">
                          {onSearchIngredient ? (
                            <button
                              type="button"
                              onClick={() => {
                                onSearchIngredient(active.replace(/\s*\([^)]*\)/g, '').trim());
                                onClose();
                              }}
                              className="text-[#181416] underline decoration-[#D91464]/40 underline-offset-4 hover:text-[#D91464] transition-colors"
                            >
                              {active}
                            </button>
                          ) : (
                            <span className="text-[#181416]">{active}</span>
                          )}
                          {idx < product.keyActives.length - 1 && (
                            <span aria-hidden="true" className="text-[#5E5458]">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1.5">
                      How to Use
                    </h4>
                    <p className="text-sm text-[#5E5458]">{product.howToUse}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E8E1E2]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1.5">
                      Precautions & Safety
                    </h4>
                    <p className="text-xs text-[#5E5458] leading-relaxed">
                      {product.precautions}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {product.reviews.length > 0 ? (
                    <div className="space-y-4">
                      {product.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-4 rounded-xl bg-white border border-[#E8E1E2] space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#181416]">
                              {rev.author} · {rev.city}
                            </span>
                            <span className="text-[#5E5458] tabular-nums">
                              {rev.rating}.0 ★ · {rev.date}
                            </span>
                          </div>
                          {rev.shadeOrVariant && (
                            <p className="text-[11px] text-[#5E5458]">
                              Pack: {rev.shadeOrVariant}
                            </p>
                          )}
                          <p className="text-sm text-[#181416] leading-relaxed">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-white border border-[#E8E1E2] text-sm text-[#5E5458]">
                      Rated {product.rating.toFixed(1)}★ across{' '}
                      {product.reviewCount.toLocaleString('en-IN')} verified shoppers. Add your own
                      review note below.
                    </div>
                  )}

                  {/* Interactive Write a Review Form */}
                  <form
                    onSubmit={handleReviewSubmit}
                    className="p-4 rounded-xl bg-white border border-[#E8E1E2] space-y-3"
                  >
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416]">
                      Add a Verified Review
                    </h4>

                    {reviewSubmitted && (
                      <p className="text-xs font-medium text-[#181416] bg-[#F3EFEF] px-3 py-2 rounded-lg">
                        Thank you — your review has been published above.
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F7] border border-[#E8E1E2] rounded-lg focus:outline-none focus:border-[#D91464]"
                      />
                      <input
                        type="text"
                        value={reviewerCity}
                        onChange={(e) => setReviewerCity(e.target.value)}
                        placeholder="City (e.g. Mumbai)"
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F7] border border-[#E8E1E2] rounded-lg focus:outline-none focus:border-[#D91464]"
                      />
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#5E5458]">
                      <span>Rating:</span>
                      {[5, 4, 3, 2, 1].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setReviewerRating(r)}
                          className={`px-2.5 py-1 rounded border tabular-nums ${
                            reviewerRating === r
                              ? 'border-[#181416] bg-[#181416] text-white font-semibold'
                              : 'border-[#E8E1E2] bg-[#FAF8F7] text-[#5E5458]'
                          }`}
                        >
                          {r} ★
                        </button>
                      ))}
                    </div>

                    <textarea
                      required
                      rows={2}
                      value={reviewerComment}
                      onChange={(e) => setReviewerComment(e.target.value)}
                      placeholder="Share how this formulation performed on your skin or hair..."
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F7] border border-[#E8E1E2] rounded-lg focus:outline-none focus:border-[#D91464]"
                    />

                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#181416] text-white rounded-lg hover:bg-[#D91464] transition-colors"
                    >
                      Submit Review
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
