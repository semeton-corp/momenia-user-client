import { http } from "../http"
import { getAuthHeader as authHeader } from "../auth-header"
import { CheckPathUrlRequest, CheckPathUrlResponse, GetUserInvitationsParams, UpdateUserInvitationRequest, UserInvitation, UserInvitationContent, UserInvitationDetail, UserInvitationOverview } from "./user-invitation.types"

export const getUserInvitationOverview = async (): Promise<UserInvitationOverview> => {
    return http("/api/v1/user-invitations/overview", { headers: authHeader() })
}

export const getUserInvitations = async (params?: GetUserInvitationsParams): Promise<UserInvitation[]> => {
    const q = new URLSearchParams()
    if (params?.statuses?.length) {
        params.statuses.forEach((s) => q.append("statuses", s))
    }
    if (params?.keyword) q.set("keyword", params.keyword)
    const qs = q.toString()
    return (await http<{ data: UserInvitation[] }>(`/api/v1/user-invitations${qs ? `?${qs}` : ""}`, { headers: authHeader() })).data
}

export const getUserInvitationDetail = async (id: string): Promise<UserInvitationDetail> => {
    return http(`/api/v1/user-invitations/dashboard/${id}`, { headers: authHeader() })
}

export const updateUserInvitation = async (id: string, data: UpdateUserInvitationRequest): Promise<UserInvitationDetail> => {
    return http(`/api/v1/user-invitations/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: authHeader(),
    })
}

// Halaman undangan publik — sengaja TANPA authHeader(): tamu yang membuka link
// undangan tidak punya akun, endpoint ini publik sepenuhnya.
export const getUserInvitationContent = async (pathUrl: string): Promise<UserInvitationContent> => {
    return http(`/api/v1/user-invitations/content/${encodeURIComponent(pathUrl)}`)
}

export const checkPathUrl = async (data: CheckPathUrlRequest): Promise<CheckPathUrlResponse> => {
    return http("/api/v1/user-invitations/slug", {
        method: "POST",
        body: JSON.stringify(data),
        headers: authHeader(),
    })
}
