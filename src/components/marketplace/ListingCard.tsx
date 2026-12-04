"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight, ShoppingBag, XCircle } from "lucide-react";
import { Button } from "@/components/Button";
import { MarketListingView } from "./types";

export function ListingCard({
  listing,
  currentUserId,
  onBuyNow,
  onTradeOffer,
  onCancelListing,
}: {
  listing: MarketListingView;
  currentUserId: string | null;
  onBuyNow: (listing: MarketListingView) => void;
  onTradeOffer: (listing: MarketListingView) => void;
  onCancelListing: (id: string) => void;
}) {
  const priceInCoins = listing.priceCoins > 0 ? listing.priceCoins : listing.pricePoints * 10;
  const isOwn = currentUserId === listing.seller.id;

  return (
    <article className="ds-market-card">
      <div className="ds-market-plate">
        {listing.card.imageUrl ? (
          <Image
            src={listing.card.imageUrl}
            alt={listing.card.name}
            fill
            unoptimized
            sizes="(max-width: 680px) 50vw, (max-width: 1100px) 33vw, 25vw"
            className="ds-market-art"
          />
        ) : (
          <div className="ds-market-fallback">
            <span aria-hidden="true">{listing.card.icon}</span>
            <span>{listing.card.name}</span>
          </div>
        )}

        <span className={`ds-stamp ds-market-rarity ${rarityTone(listing.card.rarity)}`}>
          {listing.card.rarity}
        </span>

        {listing._count.tradeOffers > 0 && (
          <span className="ds-market-offers">
            {listing._count.tradeOffers} đề nghị đổi
          </span>
        )}
      </div>

      <div className="ds-market-card-body">
        <div className="ds-market-card-head">
          <h3 className="ds-market-card-title">{listing.card.name}</h3>
          <span className="ds-market-element">{listing.card.element}</span>
        </div>

        <p className="ds-market-stats">
          <span>ATK <strong>{listing.card.attack}</strong></span>
          <span>DEF <strong>{listing.card.defense}</strong></span>
        </p>

        <p className="ds-market-seller">
          Người bán{" "}
          <Link href={`/users/${encodeURIComponent(listing.seller.username)}`}>
            @{listing.seller.username}
          </Link>
        </p>

        {listing.notes && (
          <p className="ds-market-notes">&ldquo;{listing.notes}&rdquo;</p>
        )}
      </div>

      <div className="ds-market-card-foot">
        <div className="ds-market-price">
          <span className="ds-market-price-label">Giá niêm yết</span>
          <span className="ds-market-price-value">
            {priceInCoins.toLocaleString("vi-VN")}
            <small>A2C</small>
          </span>
        </div>

        {isOwn ? (
          <div className="ds-market-actions">
            <Button
              variant="ghost"
              size="sm"
              className="ds-market-cancel"
              onClick={() => onCancelListing(listing.id)}
            >
              <XCircle aria-hidden="true" />
              Huỷ niêm yết
            </Button>
          </div>
        ) : (
          <div className="ds-market-actions">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onTradeOffer(listing)}
            >
              <ArrowLeftRight aria-hidden="true" />
              Đổi thẻ
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onBuyNow(listing)}
            >
              <ShoppingBag aria-hidden="true" />
              Mua ngay
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

function rarityTone(rarity: string) {
  switch (rarity) {
    case "UNCOMMON":
      return "ds-stamp-success";
    case "RARE":
      return "ds-stamp-accent";
    case "EPIC":
    case "LEGENDARY":
      return "ds-stamp-warning";
    case "SPECIAL":
      return "ds-stamp-danger";
    default:
      return "";
  }
}
