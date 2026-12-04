import crypto from 'node:crypto';
import { getPropertyMediaUrl } from './mediaUrls.js';
export function createSlug(title) {
    const base = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 60);
    const suffix = crypto.randomBytes(3).toString('hex');
    return `${base || 'property'}-${suffix}`;
}
export function computeAreaInCents(totalAreaSqFt) {
    if (!Number.isFinite(totalAreaSqFt) || totalAreaSqFt <= 0)
        return 0;
    return Number((totalAreaSqFt / 435.6).toFixed(2));
}
export function computePricePerSqFt(price, totalAreaSqFt) {
    if (!Number.isFinite(price) || !Number.isFinite(totalAreaSqFt) || totalAreaSqFt <= 0) {
        return 0;
    }
    return Math.round(price / totalAreaSqFt);
}
export function formatPropertyDto(property, options = {}) {
    const numericPrice = Number(property.price);
    const sortedImages = [...property.images].sort((a, b) => {
        if (a.isCover !== b.isCover)
            return a.isCover ? -1 : 1;
        return a.displayOrder - b.displayOrder;
    });
    return {
        id: property.id,
        ownerId: property.ownerId,
        title: property.title,
        slug: property.slug,
        description: property.description,
        propertyType: property.propertyType,
        listingPurpose: property.listingPurpose,
        price: numericPrice,
        rentPeriod: property.rentPeriod,
        totalAreaSqFt: property.totalAreaSqFt,
        areaInCents: computeAreaInCents(property.totalAreaSqFt),
        pricePerSqFt: computePricePerSqFt(numericPrice, property.totalAreaSqFt),
        facingDirection: property.facingDirection,
        roadWidth: property.roadWidth,
        approvalStatus: property.approvalStatus,
        approvalReference: property.approvalReference,
        landmark: property.landmark,
        publicationStatus: property.publicationStatus,
        isFeatured: property.isFeatured,
        isDemo: property.isDemo,
        ...(options.includeReviewNote ? { adminReviewNote: property.adminReviewNote } : {}),
        createdAt: property.createdAt,
        updatedAt: property.updatedAt,
        publishedAt: property.publishedAt,
        location: {
            id: property.location.id,
            locality: property.location.locality,
            city: property.location.city,
            state: property.location.state,
            postalCode: property.location.postalCode,
            latitude: property.location.latitude ? Number(property.location.latitude) : null,
            longitude: property.location.longitude ? Number(property.location.longitude) : null,
        },
        images: sortedImages.map((img) => {
            const hasManagedStorageKey = img.storageKey && !img.storageKey.startsWith('demo/');
            const thumbnailKey = img.storageKey.replace(/\.webp$/, '-thumb.webp');
            return {
                id: img.id,
                imageUrl: hasManagedStorageKey ? getPropertyMediaUrl(img.storageKey) : img.imageUrl,
                thumbnailUrl: hasManagedStorageKey
                    ? getPropertyMediaUrl(thumbnailKey)
                    : img.thumbnailUrl,
                altText: img.altText,
                category: img.category,
                displayOrder: img.displayOrder,
                isCover: img.isCover,
            };
        }),
        isFavorited: Array.isArray(property.favorites) ? property.favorites.length > 0 : false,
        ...(options.includeOwnerContact && property.owner
            ? {
                owner: {
                    id: property.owner.id,
                    fullName: property.owner.fullName,
                    phone: property.owner.phone,
                },
            }
            : {}),
    };
}
