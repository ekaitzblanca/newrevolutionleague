using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Members;
using NewRevolutionLeague.Features.Members.Command;
using NewRevolutionLeague.Features.Members.Dto;
using NewRevolutionLeague.Features.Members.Request;

namespace NewRevolutionLeague.Controllers;

[Route("[controller]")]
[ApiController]
public sealed class MembersController : ControllerBase
{
    private readonly IMembersService _membersService;

    public MembersController(IMembersService membersService)
    {
        _membersService = membersService;
    }

    /// <summary>Gets all members.</summary>
    [HttpGet]
    public async Task<ActionResult<List<MemberDto>>> Get()
    {
        List<MemberDto> members = await _membersService.GetAllAsync();
        return members;
    }

    /// <summary>Gets a member by identifier.</summary>
    [HttpGet("{id_member:guid}")]
    public async Task<ActionResult<MemberDto>> GetById(Guid id_member)
    {
        MemberDto? member = await _membersService.GetByIdAsync(id_member);
        if (member is null)
        {
            return NotFound();
        }

        return member;
    }

    /// <summary>Creates a member and returns its identifier.</summary>
    [HttpPost]
    public async Task<Guid> Create([FromBody] CreateMemberRequest request)
    {
        CreateMemberCommand command = request.Adapt<CreateMemberCommand>();
        return await _membersService.CreateAsync(command);
    }

    /// <summary>Replaces a member's details and returns its identifier.</summary>
    [HttpPut("{id_member:guid}")]
    public async Task<ActionResult<Guid>> Update(Guid id_member, [FromBody] UpdateMemberRequest request)
    {
        UpdateMemberCommand command = request.Adapt<UpdateMemberCommand>();
        bool updated = await _membersService.UpdateAsync(id_member, command);
        if (!updated)
        {
            return NotFound();
        }

        return id_member;
    }

    /// <summary>Returns whether a member was deleted.</summary>
    [HttpDelete("{id_member:guid}")]
    public async Task<bool> Delete(Guid id_member)
    {
        return await _membersService.DeleteAsync(id_member);
    }
}
