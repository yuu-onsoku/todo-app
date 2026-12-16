using System.Net;
using System.Net.Http.Json;
using backend.Data;
using backend.Dtos;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace backend.Tests;

public class TodosApiTests : IDisposable
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public TodosApiTests()
    {
        var databaseName = Guid.NewGuid().ToString();

        // テストの中でAPIを起動する。DBだけPostgreSQLから仮のDBに差し替える
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<DbContextOptions<AppDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<AppDbContext>>();
                services.AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase(databaseName));
            });
        });
        _client = _factory.CreateClient();
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
    }

    private static object NewTodo(string content) =>
        new { content, isCompleted = false, dueDate = "2026-12-25" };

    private async Task<TodoResponse> CreateAsync(string content)
    {
        var response = await _client.PostAsJsonAsync("/api/todos", NewTodo(content));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<TodoResponse>())!;
    }

    [Fact]
    public async Task 登録したTODOを取得できる()
    {
        var createResponse = await _client.PostAsJsonAsync("/api/todos", NewTodo("牛乳を買う"));
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode); // 201

        var created = await createResponse.Content.ReadFromJsonAsync<TodoResponse>();
        Assert.NotNull(created);

        var todo = await _client.GetFromJsonAsync<TodoResponse>($"/api/todos/{created.Id}");
        Assert.NotNull(todo);
        Assert.Equal("牛乳を買う", todo.Content);
        Assert.False(todo.IsCompleted);
        Assert.Equal(new DateOnly(2026, 12, 25), todo.DueDate);
    }

    [Fact]
    public async Task TODOを更新できる()
    {
        var created = await CreateAsync("牛乳を買う");

        var response = await _client.PutAsJsonAsync(
            $"/api/todos/{created.Id}",
            new { content = "牛乳を2本買う", isCompleted = true, dueDate = "2026-12-26" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode); // 200
        var updated = await response.Content.ReadFromJsonAsync<TodoResponse>();
        Assert.NotNull(updated);
        Assert.Equal("牛乳を2本買う", updated.Content);
        Assert.True(updated.IsCompleted);
    }

    [Fact]
    public async Task TODOを削除すると取得できなくなる()
    {
        var created = await CreateAsync("牛乳を買う");

        var deleteResponse = await _client.DeleteAsync($"/api/todos/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode); // 204

        var getResponse = await _client.GetAsync($"/api/todos/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode); // 404
    }

    [Fact]
    public async Task 内容が101文字だと400が返る()
    {
        var response = await _client.PostAsJsonAsync("/api/todos", NewTodo(new string('あ', 101)));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode); // 400
    }

    [Fact]
    public async Task 存在しないIDを更新しようとすると404が返る()
    {
        var response = await _client.PutAsJsonAsync("/api/todos/99999", NewTodo("存在しないTODO"));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode); // 404
    }
}