class ApiResponse {
  status: number;
  message: string;
  data: any;

  constructor(status: number, message: string = "Something went wrong", data: any) {
    this.status = status;
    this.message = message;
    this.data = data;
  }
}

export { ApiResponse };
