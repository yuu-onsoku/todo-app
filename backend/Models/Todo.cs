using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Todo
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Content { get; set; } = string.Empty;   // 1. 内容（100文字まで）

    public bool IsCompleted { get; set; }                  // 2. 完了/未完了

    public DateOnly DueDate { get; set; }                  // 3. 予定日

    public DateTime CreatedAt { get; set; }                // 4. 作成日時
    public DateTime UpdatedAt { get; set; }                // 5. 更新日時
}