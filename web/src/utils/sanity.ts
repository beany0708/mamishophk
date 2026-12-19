import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { defineQuery } from 'groq';
import { sanityClient } from 'sanity:client';

export const SITE_SETTINGS_QUERY = defineQuery(
	`*[_type == "siteSettings"][0]{
		brandName,
		logo {
			asset,
			hotspot,
			crop
		},
		heroSlides[]{
			_key,
			badge,
			caption,
			alt,
			image {
				asset,
				hotspot,
				crop
			}
		},
		promoBanner,
		remainingQuota,
		whatsappNumber,
		serviceAreas,
		perks,
		teamStats[]{
			_key,
			value,
			label
		},
		prepTips[]{
			_key,
			title,
			description
		},
		seoTitle,
		seoDescription
	}`,
);

export const TREATMENT_PLANS_QUERY = defineQuery(
	`*[_type == "treatmentPlan"] | order(sortOrder asc){
		_id,
		title,
		badge,
		featured,
		priceText,
		duration,
		features,
		perksHighlight,
		recommendedFor,
		sortOrder
	}`,
);

export const TESTIMONIALS_QUERY = defineQuery(
	`*[_type == "testimonial"] | order(_createdAt asc){
		_id,
		motherLabel,
		planUsed,
		resultSummary,
		quote,
		beforeAfterImage {
			asset,
			hotspot,
			crop,
			alt
		}
	}`,
);

export const FAQ_ITEMS_QUERY = defineQuery(
	`*[_type == "faqItem"] | order(sortOrder asc){
		_id,
		question,
		answer,
		sortOrder
	}`,
);

export const MEDIA_ITEMS_QUERY = defineQuery(
	`*[_type == "mediaItem"] | order(order asc, _createdAt asc){
		_id,
		title,
		mediaType,
		category,
		featured,
		order,
		image {
			asset,
			hotspot,
			crop
		},
		"videoUrl": video.asset->url
	}`,
);

export const PAGES_QUERY = defineQuery(
	`*[_type == "page" && defined(slug.current)] | order(_createdAt desc){
		_id,
		title,
		slug,
		summary,
		mainImage {
			asset,
			hotspot,
			crop,
			alt
		}
	}`,
);

export const PAGE_SLUGS_QUERY = defineQuery(
	`*[_type == "page" && defined(slug.current)]{
		"params": { "slug": slug.current }
	}`,
);

export const PAGE_BY_SLUG_QUERY = defineQuery(
	`*[_type == "page" && slug.current == $slug][0]{
		_id,
		title,
		slug,
		summary,
		mainImage {
			asset,
			hotspot,
			crop,
			alt
		},
		body,
		seo {
			title,
			description
		}
	}`,
);

export const fallbackData = {
	settings: {
		brandName: 'Mamishophk',
		logo: null as SanityImageSource | null,
		promoBanner: '孕媽早鳥預約享限時禮遇 · 10次療程尊享 Clarins 護理配套',
		remainingQuota: 5,
		whatsappNumber: import.meta.env.PUBLIC_WHATSAPP_NUMBER || '85290000000',
		serviceAreas: '港九新界上門服務',
		seoTitle: '香港上門紮肚服務推薦 | 古法紮肚及產後修身 | Mamishophk',
		seoDescription:
			'全女班專業認證紮肚師一對一上門服務，結合古法紮肚與產後修身，順產及剖腹產媽媽適用。10次療程尊享 Clarins 護理油及純棉紮肚布，立即查詢檔期。',
	},
	perks: [
		'一枝 Clarins 100% 純植物護理油',
		'使用 Clarins 擊脂塑型霜',
		'一條全新純棉紮肚布',
		'一條舒適束腹褲',
	],
	teamStats: [
		{ value: '4+ 年', label: '紮肚師入行年資' },
		{ value: '100+', label: '單獨處理個案經驗' },
		{ value: '100%', label: '全女班專業認證' },
	],
	heroSlides: [] as Array<{
		badge?: string;
		caption?: string;
		alt?: string;
		image: SanityImageSource;
	}>,
	prepTips: [
		{ title: '準備2條大毛巾', description: '用於遮蓋身體保暖' },
		{ title: '紮起頭髮至較高位置', description: '以避免按摩油沾染頭髮' },
		{ title: '紮肚前避免食太飽，去定廁所', description: '以避免按摩造成不適' },
		{ title: '餵人奶媽咪建議泵定奶', description: '以免按背時受壓不適' },
		{ title: '最好穿著有後扣既胸圍', description: '方便按摩時穿脫' },
		{ title: '下午時段紮肚媽咪建議紮肚前沖定涼', description: '咁就唔洗當晚太夜沖涼' },
		{ title: '紮肚師用機需要插線', description: '麻煩係床附近準備一個閒置插座位' },
	],
	plans: [
		{
			title: '古法紮肚',
			badge: '入門修復',
			featured: false,
			priceText: '$8,400 / 10次',
			duration: '50 分鐘 / 次',
			features: ['進度紀錄', '全人手按摩（腹、背臀、肩頸）', '360度打結式紮肚'],
			perksHighlight: [] as string[],
			recommendedFor: '骨感小肚媽、鬆弛不嚴重',
		},
		{
			title: '皇牌紮肚',
			badge: '最多媽媽選擇',
			featured: true,
			priceText: '$9,400 / 10次',
			duration: '75 分鐘 / 次',
			features: ['進度紀錄', '全人手按摩（腹、背臀、肩頸）', '爆脂機', '溫炙暖宮機', '360度打結式紮肚'],
			perksHighlight: ['附贈 盤骨閉合 3 次'],
			recommendedFor: '正常身型、水腫鬆弛假肚腩、骨架外擴媽媽',
		},
		{
			title: '塑型去腫紮肚',
			badge: '深層塑形',
			featured: false,
			priceText: '$10,400 / 10次',
			duration: '90 分鐘 / 次',
			features: ['進度紀錄', '全人手按摩（腹、背臀、肩頸）', '爆脂機', '溫炙暖宮機', '360度打結式紮肚'],
			perksHighlight: ['附贈 盤骨閉合 4 次', '附贈 磁叉按摩 10 次'],
			recommendedFor: '身型較大、背部多贅肉、鬆弛、水腫、肌肉繃緊',
		},
	],
	testimonials: [
		{
			motherLabel: '順產媽媽 · 陳太',
			planUsed: '皇牌紮肚 10次',
			resultSummary: '腰圍明顯收緊、抱 B 唔再易攰',
			quote: '紮住條布透氣度比想像中好，師傅手勢好穩陣，完全唔會箍到抖唔到氣。',
			beforeAfterImage: null as { asset?: unknown; alt?: string | null } | null,
		},
		{
			motherLabel: '剖腹產媽媽 · 林太',
			planUsed: '塑型去腫紮肚 10次',
			resultSummary: '水腫消退快、假肚腩改善明顯',
			quote: '由評估到每次上門都好細心，冇硬銷壓力，最鍾意有進度紀錄睇住自己改變。',
			beforeAfterImage: null as { asset?: unknown; alt?: string | null } | null,
		},
	],
	faqs: [
		{
			question: '順產同剖腹產分別要等幾耐先可以開始紮肚？',
			answer: '一般順產約 2–4 星期、剖腹產約 6–8 星期（需視乎傷口癒合及醫生建議），歡迎先 WhatsApp 提供分娩日期作初步評估。',
		},
		{
			question: '紮住條布可唔可以餵人奶、抱 BB 或去廁所？',
			answer: '可以。10次療程包含全新純棉紮肚布與舒適束腹褲，日常走動、照顧 BB 及如廁均會配合指導。',
		},
		{
			question: '幾時預約最啱？',
			answer: '建議懷孕 6–8 個月或產後盡早預約鎖定檔期，方便安排紮肚師上門時間。',
		},
	],
	mediaItems: [] as Array<{
		id: string;
		title: string;
		mediaType: 'photo' | 'video';
		category: string;
		featured: boolean;
		image: SanityImageSource | null;
		videoUrl: string | null;
	}>,
};

export async function getSiteData() {
	try {
		const [settings, plans, testimonials, faqs, mediaItems] = await Promise.all([
			sanityClient.fetch(SITE_SETTINGS_QUERY),
			sanityClient.fetch(TREATMENT_PLANS_QUERY),
			sanityClient.fetch(TESTIMONIALS_QUERY),
			sanityClient.fetch(FAQ_ITEMS_QUERY),
			sanityClient.fetch(MEDIA_ITEMS_QUERY),
		]);

		return {
			settings: {
				brandName: settings?.brandName || fallbackData.settings.brandName,
				logo: settings?.logo?.asset ? settings.logo : null,
				promoBanner: settings?.promoBanner || fallbackData.settings.promoBanner,
				remainingQuota: settings?.remainingQuota ?? fallbackData.settings.remainingQuota,
				whatsappNumber: settings?.whatsappNumber || fallbackData.settings.whatsappNumber,
				serviceAreas: settings?.serviceAreas || fallbackData.settings.serviceAreas,
				seoTitle: settings?.seoTitle || fallbackData.settings.seoTitle,
				seoDescription: settings?.seoDescription || fallbackData.settings.seoDescription,
			},
			perks: settings?.perks?.length ? settings.perks : fallbackData.perks,
			teamStats: settings?.teamStats?.length
				? settings.teamStats.map((stat) => ({
						value: stat.value || '',
						label: stat.label || '',
					}))
				: fallbackData.teamStats,
			heroSlides: settings?.heroSlides?.length
				? settings.heroSlides
						.filter((slide) => Boolean(slide.image?.asset))
						.map((slide) => ({
							badge: slide.badge || undefined,
							caption: slide.caption || undefined,
							alt: slide.alt || undefined,
							image: slide.image as SanityImageSource,
						}))
				: fallbackData.heroSlides,
			prepTips: settings?.prepTips?.length
				? settings.prepTips.map((tip) => ({
						title: tip.title || '',
						description: tip.description || '',
					}))
				: fallbackData.prepTips,
			plans: plans?.length
				? plans.map((plan) => ({
						title: plan.title || '',
						badge: plan.badge || undefined,
						featured: Boolean(plan.featured),
						priceText: plan.priceText || '',
						duration: plan.duration || '',
						features: plan.features || [],
						perksHighlight: plan.perksHighlight || [],
						recommendedFor: plan.recommendedFor || '',
					}))
				: fallbackData.plans,
			testimonials: testimonials?.length
				? testimonials.map((item) => ({
						motherLabel: item.motherLabel || '',
						planUsed: item.planUsed || '',
						resultSummary: item.resultSummary || '',
						quote: item.quote || '',
						beforeAfterImage: item.beforeAfterImage?.asset ? item.beforeAfterImage : null,
					}))
				: fallbackData.testimonials,
			faqs: faqs?.length
				? faqs.map((faq) => ({
						question: faq.question || '',
						answer: faq.answer || '',
					}))
				: fallbackData.faqs,
			mediaItems: mediaItems?.length
				? mediaItems.map((item) => ({
						id: item._id,
						title: item.title || '',
						mediaType: (item.mediaType === 'video' ? 'video' : 'photo') as 'photo' | 'video',
						category: item.category || 'results',
						featured: Boolean(item.featured),
						image: item.image?.asset ? item.image : null,
						videoUrl: item.videoUrl || null,
					}))
				: fallbackData.mediaItems,
		};
	} catch {
		return fallbackData;
	}
}

export async function getPages() {
	return await sanityClient.fetch(PAGES_QUERY);
}

export async function getPageSlugs() {
	return await sanityClient.fetch(PAGE_SLUGS_QUERY);
}

export async function getPageBySlug(slug: string) {
	return await sanityClient.fetch(PAGE_BY_SLUG_QUERY, { slug });
}

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
	return builder.image(source);
}
