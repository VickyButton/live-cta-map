class APIFetch {
  public async get<T>(url: string, params?: URLSearchParams) {
    const fullUrl = params ? `${url}?${params}` : url;
    const method = 'GET';
    const response = await fetch(fullUrl, {
      method,
    });

    return await this.handleResponse<T>(response);
  }

  public async post<T>(url: string, body: unknown) {
    const method = 'POST';
    const response = await fetch(url, {
      method,
      body: JSON.stringify(body),
    });

    return await this.handleResponse<T>(response);
  }

  public async put<T>(url: string, body: unknown) {
    const method = 'PUT';
    const response = await fetch(url, {
      method,
      body: JSON.stringify(body),
    });

    return await this.handleResponse<T>(response);
  }

  public async patch<T>(url: string, body: unknown) {
    const method = 'PATCH';
    const response = await fetch(url, {
      method,
      body: JSON.stringify(body),
    });

    return await this.handleResponse<T>(response);
  }

  public async delete<T>(url: string, body: unknown) {
    const method = 'DELETE';
    const response = await fetch(url, {
      method,
      body: JSON.stringify(body),
    });

    return await this.handleResponse<T>(response);
  }

  private async handleResponse<T>(response: Response) {
    if (!response.ok) {
      throw new Error(response.status.toString());
    }

    return await response.json() as T;
  }
}

export const apiFetch = new APIFetch();
