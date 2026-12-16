using backend.Dtos;
using backend.Services;

using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")] // → /api/todos
public class TodosController : ControllerBase
{
    private readonly ITodoService _todoService;

    public TodosController(ITodoService todoService)
    {
        _todoService = todoService;
    }

    // R: 一覧（GET /api/todos?status=all|active|completed）
    [HttpGet]
    public async Task<ActionResult<List<TodoResponse>>> GetTodos([FromQuery] string status = "all")
    {
        return await _todoService.GetTodosAsync(status);
    }

    // R: 1件取得（GET /api/todos/5）
    [HttpGet("{id}")]
    public async Task<ActionResult<TodoResponse>> GetTodo(int id)
    {
        var todo = await _todoService.GetTodoAsync(id);
        if (todo is null)
        {
            return NotFound();
        }
        return todo;
    }

    // C: 登録（POST /api/todos）
    [HttpPost]
    public async Task<ActionResult<TodoResponse>> CreateTodo(TodoRequest request)
    {
        var todo = await _todoService.CreateTodoAsync(request);
        return CreatedAtAction(nameof(GetTodo), new { id = todo.Id }, todo);
    }

    // U: 更新（PUT /api/todos/5）
    [HttpPut("{id}")]
    public async Task<ActionResult<TodoResponse>> UpdateTodo(int id, TodoRequest request)
    {
        var todo = await _todoService.UpdateTodoAsync(id, request);
        if (todo is null)
        {
            return NotFound();
        }
        return todo;
    }

    // D: 物理削除（DELETE /api/todos/5）
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTodo(int id)
    {
        var deleted = await _todoService.DeleteTodoAsync(id);
        if (!deleted)
        {
            return NotFound();
        }
        return NoContent();
    }
}