using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Members.Command;
using NewRevolutionLeague.Features.Members.Dto;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Members;

public interface IMembersService
{
    Task<List<MemberDto>> GetAllAsync();
    Task<MemberDto?> GetByIdAsync(Guid id);
    Task<Guid> CreateAsync(CreateMemberCommand command);
    Task<bool> UpdateAsync(Guid   , UpdateMemberCommand command);
    Task<bool> DeleteAsync(Guid id);
}

public sealed class MembersService(ApplicationDbContext db) : IMembersService
{
    public Task<List<MemberDto>> GetAllAsync() =>
        db.members.AsNoTracking()
            .OrderBy(member => member.id_member)
            .ProjectToType<MemberDto>()
            .ToListAsync();

    public Task<MemberDto?> GetByIdAsync(Guid id) =>
        db.members.AsNoTracking()
            .Where(member => member.id_member == id)
            .ProjectToType<MemberDto>()
            .SingleOrDefaultAsync();

    public async Task<Guid> CreateAsync(CreateMemberCommand command)
    {
        var member = command.Adapt<Member>();
        db.members.Add(member);
        await db.SaveChangesAsync();
        return member.id_member;
    }

    public async Task<bool> UpdateAsync(Guid id, UpdateMemberCommand command) =>
        await db.members.Where(member => member.id_member == id)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(member => member.nickname, command.nickname)
                .SetProperty(member => member.discord, command.discord)
                .SetProperty(member => member.platform, command.platform)
                .SetProperty(member => member.platform_id, command.platform_id)) != 0;

    public async Task<bool> DeleteAsync(Guid id) =>
        await db.members.Where(member => member.id_member == id)
            .ExecuteDeleteAsync() != 0;
}
