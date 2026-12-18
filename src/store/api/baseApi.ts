import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';
import { API_BASE_URL } from '../../config/apiConfig';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: 'include',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'Auth',
    'Categories',
    'Products',
    'Projects',
    'BeforeAfter',
    'Leads',
    'Measurements',
    'SiteVisits',
    'Agents',
    'Analytics',
    'Chats',
    'FAQs',
    'Contacts',
    'Notifications',
    'Settings',
  ],
  endpoints: (builder) => ({
    // Auth
    getRegistrationStatus: builder.query<any, void>({
      query: () => '/auth/registration-status',
    }),
    initiateRegistration: builder.mutation<any, { name: string; email: string; mobile: string }>({
      query: (body) => ({ url: '/auth/register/initiate', method: 'POST', body }),
    }),
    completeRegistration: builder.mutation<any, any>({
      query: (body) => ({ url: '/auth/register/complete', method: 'POST', body }),
    }),
    adminLogin: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      invalidatesTags: ['Auth'],
    }),
    agentLogin: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/agent/login', method: 'POST', body }),
      invalidatesTags: ['Auth'],
    }),
    logoutUser: builder.mutation<any, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    forgotPassword: builder.mutation<any, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation<any, { token: string; password: string }>({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    getMe: builder.query<any, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    updateAdminProfile: builder.mutation<any, { name?: string; mobile?: string }>({
      query: (body) => ({ url: '/auth/profile', method: 'PATCH', body }),
      invalidatesTags: ['Auth'],
    }),
    inviteAdmin: builder.mutation<any, { name: string; email: string; mobile: string }>({
      query: (body) => ({ url: '/auth/invite', method: 'POST', body }),
    }),

    // Analytics
    trackVisit: builder.mutation<any, any>({
      query: (body) => ({ url: '/analytics/track', method: 'POST', body }),
    }),
    getDashboardStats: builder.query<any, void>({
      query: () => '/analytics/dashboard',
      providesTags: ['Analytics', 'Leads', 'Contacts'],
    }),
    getAnalyticsReports: builder.query<any, string>({
      query: (period = 'weekly') => `/analytics/reports?period=${period}`,
      providesTags: ['Analytics'],
    }),
    generateAiReport: builder.mutation<
      any,
      { rangeType: 'today' | 'last7' | 'last30' | 'custom'; startDate?: string; endDate?: string }
    >({
      query: (body) => ({ url: '/analytics/ai-report', method: 'POST', body }),
    }),

    // Categories
    getPublicCategories: builder.query<any, void>({
      query: () => '/categories',
      providesTags: ['Categories'],
    }),
    getPublicCategory: builder.query<any, string>({
      query: (idOrSlug) => `/categories/${idOrSlug}`,
      providesTags: ['Categories'],
    }),
    getAdminCategories: builder.query<any, void>({
      query: () => '/categories/admin',
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/categories', method: 'POST', body }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<any, { id: string; reassignToCategoryId?: string }>({
      query: ({ id, reassignToCategoryId }) => ({
        url: reassignToCategoryId
          ? `/categories/${id}?reassignToCategoryId=${reassignToCategoryId}`
          : `/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories', 'Products'],
    }),

    // Products
    getPublicProducts: builder.query<
      any,
      {
        category?: string;
        search?: string;
        featured?: boolean;
        sort?: string;
        material?: string;
        color?: string;
        thickness?: string;
        usage?: string;
        limit?: number;
      } | void
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.category) qs.set('category', params.category);
        if (params?.search) qs.set('search', params.search);
        if (params?.featured) qs.set('featured', 'true');
        if (params?.sort) qs.set('sort', params.sort);
        if (params?.material) qs.set('material', params.material);
        if (params?.color) qs.set('color', params.color);
        if (params?.thickness) qs.set('thickness', params.thickness);
        if (params?.usage) qs.set('usage', params.usage);
        qs.set('limit', String(params?.limit || 100));
        const queryStr = qs.toString();
        return queryStr ? `/products?${queryStr}` : '/products';
      },
      providesTags: ['Products'],
    }),
    getPublicProduct: builder.query<any, string>({
      query: (idOrSlug) => `/products/${idOrSlug}`,
      providesTags: ['Products'],
    }),
    getAdminProducts: builder.query<any, { category?: string; search?: string; status?: string; limit?: number } | void>({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.category) qs.set('category', params.category);
        if (params?.search) qs.set('search', params.search);
        if (params?.status) qs.set('status', params.status);
        qs.set('limit', String(params?.limit || 100));
        const queryStr = qs.toString();
        return queryStr ? `/products/admin?${queryStr}` : '/products/admin';
      },
      providesTags: ['Products'],
    }),
    createProduct: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: ['Products', 'Categories'],
    }),
    updateProduct: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/products/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Products', 'Categories'],
    }),
    deleteProduct: builder.mutation<any, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Products', 'Categories'],
    }),

    // Projects
    getPublicProjects: builder.query<any, void>({
      query: () => '/projects',
      providesTags: ['Projects'],
    }),
    getAdminProjects: builder.query<any, void>({
      query: () => '/projects/admin',
      providesTags: ['Projects'],
    }),
    createProject: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/projects', method: 'POST', body }),
      invalidatesTags: ['Projects'],
    }),
    updateProject: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/projects/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Projects'],
    }),
    deleteProject: builder.mutation<any, string>({
      query: (id) => ({ url: `/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Projects'],
    }),

    // Before & After
    getPublicBeforeAfter: builder.query<any, void>({
      query: () => '/before-after',
      providesTags: ['BeforeAfter'],
    }),
    getAdminBeforeAfter: builder.query<any, void>({
      query: () => '/before-after/admin',
      providesTags: ['BeforeAfter'],
    }),
    createBeforeAfter: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/before-after', method: 'POST', body }),
      invalidatesTags: ['BeforeAfter'],
    }),
    updateBeforeAfter: builder.mutation<any, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/before-after/${id}`, method: 'PUT', body }),
      invalidatesTags: ['BeforeAfter'],
    }),
    deleteBeforeAfter: builder.mutation<any, string>({
      query: (id) => ({ url: `/before-after/${id}`, method: 'DELETE' }),
      invalidatesTags: ['BeforeAfter'],
    }),

    // Leads
    createLead: builder.mutation<any, any>({
      query: (body) => ({ url: '/leads', method: 'POST', body }),
      invalidatesTags: ['Leads', 'Analytics', 'Notifications'],
    }),
    getLeads: builder.query<any, { search?: string; status?: string } | void>({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params?.search) qs.set('search', params.search);
        if (params?.status) qs.set('status', params.status);
        const s = qs.toString();
        return s ? `/leads?${s}` : '/leads';
      },
      providesTags: ['Leads'],
    }),
    updateLead: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/leads/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Leads', 'Analytics'],
    }),

    // Measurements & Site Visits
    createMeasurement: builder.mutation<any, FormData>({
      query: (body) => ({ url: '/measurements', method: 'POST', body }),
      invalidatesTags: ['Measurements', 'Notifications'],
    }),
    getMeasurements: builder.query<any, void>({
      query: () => '/measurements',
      providesTags: ['Measurements'],
    }),
    updateMeasurement: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/measurements/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Measurements'],
    }),
    scheduleVisitFromMeasurement: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/measurements/${id}/schedule-visit`, method: 'POST', body }),
      invalidatesTags: ['Measurements', 'SiteVisits'],
    }),
    createSiteVisit: builder.mutation<any, any>({
      query: (body) => ({ url: '/site-visits', method: 'POST', body }),
      invalidatesTags: ['SiteVisits', 'Notifications'],
    }),
    getSiteVisits: builder.query<any, void>({
      query: () => '/site-visits',
      providesTags: ['SiteVisits'],
    }),
    updateSiteVisit: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/site-visits/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['SiteVisits'],
    }),

    // Agents
    getAgents: builder.query<any, void>({
      query: () => '/agents',
      providesTags: ['Agents'],
    }),
    createAgent: builder.mutation<any, any>({
      query: (body) => ({ url: '/agents', method: 'POST', body }),
      invalidatesTags: ['Agents'],
    }),
    updateAgent: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/agents/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Agents'],
    }),

    // Chat & Chatbot
    getChatAvailability: builder.query<any, void>({
      query: () => '/chat/availability',
    }),
    startChatConversation: builder.mutation<any, any>({
      query: (body) => ({ url: '/chat/start', method: 'POST', body }),
      invalidatesTags: ['Chats'],
    }),
    getChatMessages: builder.query<any, string>({
      query: (conversationId) => `/chat/${conversationId}/messages`,
    }),
    getAdminConversations: builder.query<any, void>({
      query: () => '/chat/admin/conversations',
      providesTags: ['Chats'],
    }),
    assignChatConversation: builder.mutation<any, { conversationId: string; agentId: string | null }>({
      query: ({ conversationId, agentId }) => ({
        url: `/chat/admin/${conversationId}/assign`,
        method: 'PATCH',
        body: { agentId },
      }),
      invalidatesTags: ['Chats'],
    }),
    closeChatConversation: builder.mutation<any, string>({
      query: (conversationId) => ({ url: `/chat/admin/${conversationId}/close`, method: 'PATCH' }),
      invalidatesTags: ['Chats'],
    }),
    askChatbot: builder.mutation<any, { message: string; productSlugOrId?: string }>({
      query: (body) => ({ url: '/chatbot/ask', method: 'POST', body }),
    }),
    getAdminFaqs: builder.query<any, void>({
      query: () => '/chatbot/admin/faqs',
      providesTags: ['FAQs'],
    }),
    createFaq: builder.mutation<any, any>({
      query: (body) => ({ url: '/chatbot/admin/faqs', method: 'POST', body }),
      invalidatesTags: ['FAQs'],
    }),
    updateFaq: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/chatbot/admin/faqs/${id}`, method: 'PUT', body }),
      invalidatesTags: ['FAQs'],
    }),
    deleteFaq: builder.mutation<any, string>({
      query: (id) => ({ url: `/chatbot/admin/faqs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['FAQs'],
    }),

    // Contact, Notifications, Settings
    submitContact: builder.mutation<any, any>({
      query: (body) => ({ url: '/contact', method: 'POST', body }),
      invalidatesTags: ['Contacts', 'Notifications', 'Analytics'],
    }),
    getContacts: builder.query<any, void>({
      query: () => '/contact',
      providesTags: ['Contacts'],
    }),
    updateContact: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/contact/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Contacts'],
    }),
    getNotifications: builder.query<any, void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    markNotificationRead: builder.mutation<any, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notifications'],
    }),
    getPublicSettings: builder.query<any, void>({
      query: () => '/settings/public',
      providesTags: ['Settings'],
    }),
    getAdminSettings: builder.query<any, void>({
      query: () => '/settings/admin',
      providesTags: ['Settings'],
    }),
    updateAdminSettings: builder.mutation<any, any>({
      query: (body) => ({ url: '/settings/admin', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),
  }),
});

export const {
  useGetRegistrationStatusQuery,
  useInitiateRegistrationMutation,
  useCompleteRegistrationMutation,
  useAdminLoginMutation,
  useAgentLoginMutation,
  useLogoutUserMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetMeQuery,
  useUpdateAdminProfileMutation,
  useInviteAdminMutation,
  useTrackVisitMutation,
  useGetDashboardStatsQuery,
  useGetAnalyticsReportsQuery,
  useGenerateAiReportMutation,
  useGetPublicCategoriesQuery,
  useGetPublicCategoryQuery,
  useGetAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetPublicProductsQuery,
  useGetPublicProductQuery,
  useGetAdminProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetPublicProjectsQuery,
  useGetAdminProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetPublicBeforeAfterQuery,
  useGetAdminBeforeAfterQuery,
  useCreateBeforeAfterMutation,
  useUpdateBeforeAfterMutation,
  useDeleteBeforeAfterMutation,
  useCreateLeadMutation,
  useGetLeadsQuery,
  useUpdateLeadMutation,
  useCreateMeasurementMutation,
  useGetMeasurementsQuery,
  useUpdateMeasurementMutation,
  useScheduleVisitFromMeasurementMutation,
  useCreateSiteVisitMutation,
  useGetSiteVisitsQuery,
  useUpdateSiteVisitMutation,
  useGetAgentsQuery,
  useCreateAgentMutation,
  useUpdateAgentMutation,
  useGetChatAvailabilityQuery,
  useStartChatConversationMutation,
  useGetChatMessagesQuery,
  useGetAdminConversationsQuery,
  useAssignChatConversationMutation,
  useCloseChatConversationMutation,
  useAskChatbotMutation,
  useGetAdminFaqsQuery,
  useCreateFaqMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
  useSubmitContactMutation,
  useGetContactsQuery,
  useUpdateContactMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useGetPublicSettingsQuery,
  useGetAdminSettingsQuery,
  useUpdateAdminSettingsMutation,
} = baseApi;
