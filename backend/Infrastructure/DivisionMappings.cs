using Mapster;
using NewRevolutionLeague.Features.DivisionTeams.Dtos;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Infrastructure;

internal sealed class DivisionMappings : IRegister
{
  public void Register(TypeAdapterConfig config)
  {
    config.NewConfig<DivisionTeam, DivisionTeamDto>()
      .Map(dest => dest.manager, src => src.manager_member)
      .Map(dest => dest.coach, src => src.coach_member);
  }
}
