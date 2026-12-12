import api from "./axios";

export async function getPublishedPosts({
  page = 1,
  limit = 10,
  category = "",
  search = "",
} = {}) {
  const params = { page, limit };
  if (category && category !== "all") {
    params.category = category;
  }
  if (search && search.trim()) {
    params.search = search.trim();
  }

  const response = await api.get("/posts/getPublishedPost", { params });
  return {
    posts: response.data.getPost || [],
    totalPosts: response.data.totalPosts ?? 0,
    currentPage: response.data.currentPage ?? page,
    totalPages: response.data.totalPages ?? 1,
  };
}

export async function getPostBySlug(slug) {
  const response = await api.get(
    `/posts/getPostBySlug/${encodeURIComponent(slug)}`
  );
  return response.data.post;
}

export async function getAllPosts() {
  const response = await api.get("/posts/getAllPost");
  return response.data.getPost || [];
}

export async function createPost(payload) {
  const response = await api.post("/posts/createPost", payload);
  return response.data.createNewPost;
}

export async function updatePost(id, payload) {
  const response = await api.put(`/posts/updatePost/${id}`, payload);
  return response.data.updated;
}

export async function deletePost(id) {
  const response = await api.delete(`/posts/deletePost/${id}`);
  return response.data;
}

