using Mapster;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.Members.Commands;
using NewRevolutionLeague.Features.Admin.Members.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.Members;

public interface IMemberService
{
  Task<List<MemberDto>> Get();
  Task<MemberDto> Get(Guid id_member);
  Task<Guid> Create(CreateMemberCommand command);
  Task<Guid> Update(Guid id_member, UpdateMemberCommand command);
  Task<bool> Delete(Guid id_member);
}

public class MemberService : IMemberService
{
  private readonly ApplicationDbContext _appDbContext;

  public MemberService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<MemberDto>> Get()
  {
    List<Member> members = await _appDbContext.members
      .AsNoTracking()
      .ToListAsync();

    List<MemberDto> members_dto = members.Adapt<List<MemberDto>>();

    return members_dto;
  }
  public async Task<MemberDto> Get(Guid id_member)
  {
    Member member = await _appDbContext.members
      .AsNoTracking()
      .Where(x => x.id_member == id_member)
      .FirstOrDefaultAsync();

    if (member == null) throw new KeyNotFoundException($"Entity with ID {id_member} not found.");

    MemberDto member_dto = member.Adapt<MemberDto>();

    return member_dto;
  }

  public async Task<Guid> Create(CreateMemberCommand command)
  {
    Member member = command.Adapt<Member>();

    _appDbContext.members.Add(member);

    await _appDbContext.SaveChangesAsync();

    return member.id_member;
  }

  public async Task<Guid> Update(Guid id_member, UpdateMemberCommand command)
  {
    Member? member = await _appDbContext.members
      .Where(x => x.id_member == id_member)
      .FirstOrDefaultAsync();

    if (member == null) throw new KeyNotFoundException($"Entity with ID {id_member} not found.");

    member.nickname = command.nickname ?? member.nickname;
    member.discord = command.discord ?? member.discord;
    member.platform = command.platform ?? member.platform;
    member.platform_id = command.platform_id ?? member.platform_id;

    await _appDbContext.SaveChangesAsync();

    return member.id_member;
  }

  public async Task<bool> Delete(Guid id_member)
  {
    Member? member = await _appDbContext.members
      .Where(x => x.id_member == id_member)
      .FirstOrDefaultAsync();

    if (member == null) throw new KeyNotFoundException($"Entity with ID {id_member} not found.");

    _appDbContext.members.Remove(member);

    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
