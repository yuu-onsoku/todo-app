using backend.Data;
using backend.Dtos;
using backend.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Time.Testing;

namespace backend.Tests;

public class TodoServiceTests
{
    private readonly FakeTimeProvider _time;
    private readonly TodoService _service;

    public TodoServiceTests()
    {
        // テストごとに、空の仮のDBを新しく作る
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var context = new AppDbContext(options);

        // 時計を「2026年12月20日 1:00（UTC）」に固定する
        _time = new FakeTimeProvider(new DateTimeOffset(2026, 12, 20, 1, 0, 0, TimeSpan.Zero));
        _service = new TodoService(context, _time);
    }

    private static TodoRequest Request(string content, bool isCompleted = false) =>
        new() { Content = content, IsCompleted = isCompleted, DueDate = new DateOnly(2026, 12, 25) };

    [Fact]
    public async Task 登録すると作成日時と更新日時に現在時刻が入る()
    {
        var result = await _service.CreateTodoAsync(Request("牛乳を買う"));

        var expected = new DateTime(2026, 12, 20, 1, 0, 0, DateTimeKind.Utc);
        Assert.Equal(expected, result.CreatedAt);
        Assert.Equal(expected, result.UpdatedAt);
    }

    [Fact]
    public async Task 更新すると更新日時だけが新しくなる()
    {
        var created = await _service.CreateTodoAsync(Request("牛乳を買う"));

        _time.Advance(TimeSpan.FromHours(2)); // 時計を2時間進める
        var updated = await _service.UpdateTodoAsync(created.Id, Request("牛乳を2本買う", isCompleted: true));

        Assert.NotNull(updated);
        Assert.Equal(created.CreatedAt, updated.CreatedAt);              // 作成日時は変わらない
        Assert.Equal(created.CreatedAt.AddHours(2), updated.UpdatedAt); // 更新日時は2時間後になる
        Assert.Equal("牛乳を2本買う", updated.Content);
        Assert.True(updated.IsCompleted);
    }

    [Theory]
    [InlineData("all", 3)]
    [InlineData("active", 2)]
    [InlineData("completed", 1)]
    public async Task 絞り込みの条件に合うTODOだけが返る(string status, int expectedCount)
    {
        await _service.CreateTodoAsync(Request("未完了1"));
        await _service.CreateTodoAsync(Request("未完了2"));
        await _service.CreateTodoAsync(Request("完了1", isCompleted: true));

        var result = await _service.GetTodosAsync(status);

        Assert.Equal(expectedCount, result.Count);
    }
}