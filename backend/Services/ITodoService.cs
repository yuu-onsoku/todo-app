using backend.Dtos;

namespace backend.Services;

// TodoServiceが「何ができるか」の約束事
public interface ITodoService
{
    Task<List<TodoResponse>> GetTodosAsync(string status);
    Task<TodoResponse?> GetTodoAsync(int id);
    Task<TodoResponse> CreateTodoAsync(TodoRequest request);
    Task<TodoResponse?> UpdateTodoAsync(int id, TodoRequest request);
    Task<bool> DeleteTodoAsync(int id);
}