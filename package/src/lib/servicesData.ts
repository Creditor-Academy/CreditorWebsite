// Cards on /services. Shared by /api/page-data and by the page itself, so the
// cards are in the HTML the server sends.
export const pricingData = {
    data: [
        {
            // planName: "Laurich",
            tag: "Website Launch",
            planPrice: "Website Service",
            planDescp: "Ideal for startups and small businesses taking their first steps online.",
            planIncludes: ["Custom design for up to 10 pages", "Responsive and mobile-friendly layout", "Fast page load and security optimizations", "On-page SEO optimization for key pages"],
            coverImage: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883797/creditor-website-assets/images/pricing/Cover-1.jpg", // Optional
            link: "/services/website-service",

        },
        // {
        //     // planName: "Scale",
        //     tag: "Paul Michael's",
        //     planPrice: "Live Class",
        //     // cancelPrice: "$2,199",
        //     planDescp: "Perfect for growing brands needing more customization and flexibility.",
        //     planIncludes: ["Join our interactive live classes every Tuesday & Thursday","Interactive Sessions","Hands-on learning","Session Replays"],
        //     coverImage: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883800/creditor-website-assets/images/pricing/Cover-2.jpg", // Optional
        //     link: "/services/live-class",
        // },
        // {
        //     tag: "Tradeline Exchange",
        //     planPrice: "Tradeline Exchange",
        //     planDescp: "Buy and sell seasoned tradelines to strengthen credit profiles with a secure and compliant process.",
        //     planIncludes: [
        //       "Access to verified seasoned tradelines",
        //       "Secure tradeline exchange platform",
        //       "Compliance-focused process",
        //       "Dedicated support and guidance"
        //     ],
        //     coverImage: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883800/creditor-website-assets/images/pricing/Cover-2.jpg", // Optional
        //     link: "/services/tradeline-exchange"
        //   },
        {
            tag: "Premium Education",
            planPrice: "Course Catalog",
            planDescp: "A study roadmap for Become Private, Operate Private, and Financial Freedom topics. Educational content only. Not legal, tax or financial advice. Consult a qualified professional for your situation.",
            planIncludes: [
                "Become Private - status-correction topics",
                "Operate Private - trust and PMA topics",
                "Financial Freedom - business credit topics",
                "Master class study sequence"
            ],
            coverImage: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883453/creditor-website-assets/images/courses/course-banner.webp",
            link: "/services/course-cataloges"
        },

        {
            // planName: "Elevate", 
            tag: "Private Merchant",
            planPrice: "Private Merchant",
            planDescp: "For established businesses reviewing a tailored payment setup.",
            planIncludes: ["Tailored payment solutions", "Empower your business", "Customized experience", "Seamless Payment Solutions"],
            coverImage: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883811/creditor-website-assets/images/pricing/Cover-3.jpg",// Optional
            link: "/services/private-merchant"
        },
    ],
    partnerLogo: [
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png" },
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883693/creditor-website-assets/images/logo/creditorlogoblack.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883695/creditor-website-assets/images/logo/creditorlogowhite.png" },
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png" },
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883693/creditor-website-assets/images/logo/creditorlogoblack.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883695/creditor-website-assets/images/logo/creditorlogowhite.png" },
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883691/creditor-website-assets/images/logo/creditorlogo.png" },
        { light: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883693/creditor-website-assets/images/logo/creditorlogoblack.png", dark: "https://res.cloudinary.com/dlndnmuq1/image/upload/v1768883695/creditor-website-assets/images/logo/creditorlogowhite.png" },
    ],
};
