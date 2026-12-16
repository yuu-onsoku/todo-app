using backend.Data;
using backend.Dtos;
using backend.Models;

using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class TodoService : ITodoService
{
    private readonly AppDbContext _context;
    private readonly TimeProvider _timeProvider;

    public TodoService(AppDbContext context, TimeProvider timeProvider)
    {
        _context = context;
        _timeProvider = timeProvider;
    }

    // 一覧取得（status: all / active / completed）
    public async Task<List<TodoResponse>> GetTodosAsync(string status)
    {
        var query = _context.Todos.AsQueryable();

        query = status switch
        {
            "active" => query.Where(t => !t.IsCompleted),
            "completed" => query.Where(t => t.IsCompleted),
            _ => query,
        };

        var todos = await query.OrderBy(t => t.DueDate).ThenBy(t => t.Id).ToListAsync();
        return todos.Select(TodoResponse.FromEntity).ToList();
    }

    // 1件取得（見つからなければ null）
    public async Task<TodoResponse?> GetTodoAsync(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        return todo is null ? null : TodoResponse.FromEntity(todo);
    }

    // 登録（作成日時・更新日時はここで付与する）
    public async Task<TodoResponse> CreateTodoAsync(TodoRequest request)
    {
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var todo = new Todo
        {
            Content = request.Content.Trim(),
            IsCompleted = request.IsCompleted,
            DueDate = request.DueDate!.Value,
            CreatedAt = now,
            UpdatedAt = now,
        };

        _context.Todos.Add(todo);
        await _context.SaveChangesAsync();
        return TodoResponse.FromEntity(todo);
    }

    // 更新（見つからなければ null）
    public async Task<TodoResponse?> UpdateTodoAsync(int id, TodoRequest request)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo is null)
        {
            return null;
        }

        todo.Content = request.Content.Trim();
        todo.IsCompleted = request.IsCompleted;
        todo.DueDate = request.DueDate!.Value;
        todo.UpdatedAt = _timeProvider.GetUtcNow().UtcDateTime;

        await _context.SaveChangesAsync();
        return TodoResponse.FromEntity(todo);
    }

    // 物理削除（見つからなければ false）
    public async Task<bool> DeleteTodoAsync(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo is null)
        {
            return false;
        }

        _context.Todos.Remove(todo);
        await _context.SaveChangesAsync();
        return true;
    }
}