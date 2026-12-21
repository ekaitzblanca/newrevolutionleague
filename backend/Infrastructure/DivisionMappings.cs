using Mapster;
using NewRevolutionLeague.Features.Public.DivisionTeams.Dtos;
using NewRevolutionLeague.Models.Entities;
using AdminDivisionTeamDto = NewRevolutionLeague.Features.Admin.DivisionTeams.Dtos.DivisionTeamDto;

namespace NewRevolutionLeague.Infrastructure;

internal sealed class DivisionMappings : IRegister
{
  public void Register(TypeAdapterConfig config)
  {
    config.NewConfig<DivisionTeam, DivisionTeamDto>()
      .Map(dest => dest.manager, src => src.manager_member)
      .Map(dest => dest.coach, src => src.coach_member);

    config.NewConfig<DivisionTeam, AdminDivisionTeamDto>()
      .Map(dest => dest.manager, src => src.manager_member)
      .Map(dest => dest.coach, src => src.coach_member);
  }
}
