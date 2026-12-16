using backend.Models;

namespace backend.Dtos;

// APIが返すTODOの形（DBのモデルをそのまま返さないための入れ物）
public record TodoResponse(
    int Id,
    string Content,
    bool IsCompleted,
    DateOnly DueDate,
    DateTime CreatedAt,
    DateTime UpdatedAt)
{
    // DBのモデル（Todo）から、返す用の形に変換する
    public static TodoResponse FromEntity(Todo todo) =>
        new(todo.Id, todo.Content, todo.IsCompleted, todo.DueDate, todo.CreatedAt, todo.UpdatedAt);
}