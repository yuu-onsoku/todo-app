using backend.Data;
using backend.Models;

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]   // → /api/todos
public class TodosController : ControllerBase
{
    private readonly AppDbContext _context;

    public TodosController(AppDbContext context)
    {
        _context = context;
    }

    // R: 一覧（GET /api/todos?status=all|active|completed）
    [HttpGet]
    public async Task<ActionResult<List<Todo>>> GetTodos([FromQuery] string status = "all")
    {
        var query = _context.Todos.AsQueryable();

        if (status == "active")
            query = query.Where(t => !t.IsCompleted);
        else if (status == "completed")
            query = query.Where(t => t.IsCompleted);

        return await query.OrderBy(t => t.DueDate).ThenBy(t => t.Id).ToListAsync();
    }

    // R: 1件取得（GET /api/todos/5）
    [HttpGet("{id}")]
    public async Task<ActionResult<Todo>> GetTodo(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo == null) return NotFound();
        return todo;
    }

    // C: 登録（POST /api/todos）
    [HttpPost]
    public async Task<ActionResult<Todo>> CreateTodo(TodoRequest request)
    {
        var now = DateTime.UtcNow;
        var todo = new Todo
        {
            Content = request.Content,
            IsCompleted = request.IsCompleted,
            DueDate = request.DueDate!.Value,
            CreatedAt = now,   // 4. 作成日時はサーバーで付与
            UpdatedAt = now    // 5. 更新日時はサーバーで付与
        };

        _context.Todos.Add(todo);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetTodo), new { id = todo.Id }, todo);
    }

    // U: 更新（PUT /api/todos/5）
    [HttpPut("{id}")]
    public async Task<ActionResult<Todo>> UpdateTodo(int id, TodoRequest request)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo == null) return NotFound();

        todo.Content = request.Content;
        todo.IsCompleted = request.IsCompleted;
        todo.DueDate = request.DueDate!.Value;
        todo.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return todo;
    }

    // D: 物理削除（DELETE /api/todos/5）
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTodo(int id)
    {
        var todo = await _context.Todos.FindAsync(id);
        if (todo == null) return NotFound();

        _context.Todos.Remove(todo);   // DBから行そのものを消す
        await _context.SaveChangesAsync();
        return NoContent();
    }
}