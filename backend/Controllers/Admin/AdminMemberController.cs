using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Members;
using NewRevolutionLeague.Features.Admin.Members.Commands;
using NewRevolutionLeague.Features.Admin.Members.Dtos;
using NewRevolutionLeague.Features.Admin.Members.Requests;
using System.ComponentModel;

namespace NewRevolutionLeague.Controllers.Admin;

[Route("[controller]")]
[ApiController]
public class AdminMemberController : ControllerBase
{
  private readonly IMemberService _memberService;

  public AdminMemberController(IMemberService memberService)
  {
    _memberService = memberService;
  }

  [HttpGet]
  public async Task<ActionResult<List<MemberDto>>> Get()
  {
    try
    {
      List<MemberDto> members_dto = await _memberService.Get();

      return members_dto;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpGet("{id_member}")]
  public async Task<ActionResult<MemberDto>> Get(Guid id_member)
  {
    try
    {
      MemberDto member_dto = await _memberService.Get(id_member);

      return member_dto;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpPost]
  public async Task<ActionResult<Guid>> Create([FromBody] CreateMemberRequest request)
  {
    try
    {
      CreateMemberCommand command = request.Adapt<CreateMemberCommand>();

      Guid id_created = await _memberService.Create(command);

      return id_created;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpPut("{id_member}")]
  public async Task<ActionResult<Guid>> Update(Guid id_member, [FromBody] UpdateMemberRequest request)
  {
    try
    {
      UpdateMemberCommand command = request.Adapt<UpdateMemberCommand>();

      Guid id_updated = await _memberService.Update(id_member, command);

      return id_updated;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpDelete("{id_member}")]
  public async Task<ActionResult<bool>> Delete(Guid id_member)
  {
    try
    {
      bool is_deleted = await _memberService.Delete(id_member);

      return is_deleted;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }
}
