using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class TodoRequest
{
    [Required(ErrorMessage = "内容を入力してください")]
    [MaxLength(100, ErrorMessage = "内容は100文字以内で入力してください")]
    public string Content { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }

    [Required(ErrorMessage = "予定日を入力してください")]
    public DateOnly? DueDate { get; set; }
}