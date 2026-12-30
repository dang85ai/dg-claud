-- Applied as migration show_approved_portraits_to_authorized_roster_viewers.
-- Public photo consent stays required. Private access retains existing manager/guardian scope.
CREATE OR REPLACE FUNCTION app_private.roster_snapshot(private_view boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare manager boolean:=app_private.is_admin_aal2(); me uuid:=auth.uid(); result jsonb; private_ok boolean:=false;
begin
 if private_view then
  if me is null or not app_private.is_team_member() then raise exception 'Team sign-in required'; end if;
  if exists(select 1 from public.user_roles where user_id=me and role in ('admin','manager')) and not manager then raise exception 'Complete multi-factor authentication'; end if;
  private_ok:=true;
 end if;
 select jsonb_build_object('manager',manager and private_ok,'formation',(select to_jsonb(f) from public.roster_formation f where id='team'),
 'players',coalesce((select jsonb_agg(jsonb_build_object(
 'id',p.id,'name',coalesce(pp.display_first_name,p.first_name),'number',p.jersey_number,'position',p.position,'active',p.active,
 'slot',case when private_ok or pp.show_on_field then pp.field_slot else null end,'show_on_field',coalesce(pp.show_on_field,false),'public_visible',coalesce(pp.public_visible,false),
 'can_edit',private_ok and (manager or app_private.guardian_for_player(p.id)),
 'name_consent',app_private.roster_consent(p.id,false),'photo_consent',app_private.roster_consent(p.id,true),
 'photo_id',case when (private_ok or (app_private.roster_consent(p.id,true) and m.public_consent_reviewed)) and m.status='approved' and m.consent_reviewed and m.exif_stripped and m.deleted_at is null and m.processed_private_path is not null then m.id else null end,
 'parents',case when manager and private_ok then coalesce((select jsonb_agg(jsonb_build_object('guardian_id',g.id,'name',g.full_name,'relationship',pg.relationship)) from public.player_guardians pg join public.guardians g on g.id=pg.guardian_id where pg.player_id=p.id),'[]'::jsonb) else '[]'::jsonb end
 ) order by p.first_name) from public.players p left join public.player_public_profiles pp on pp.player_id=p.id left join public.media_items m on m.id=coalesce(pp.profile_media_id,case when private_ok then (
 select r.media_id from public.profile_photo_requests r
 join public.media_items approved_media on approved_media.id=r.media_id
 where r.player_id=p.id and r.status='approved'
 and approved_media.status='approved' and approved_media.consent_reviewed
 and approved_media.exif_stripped and approved_media.deleted_at is null
 and approved_media.processed_private_path is not null
 order by r.reviewed_at desc nulls last,r.created_at desc limit 1
) else null end)
 where (private_ok and (manager or app_private.guardian_for_player(p.id))) or (p.active and pp.public_visible and app_private.site_is_public() and app_private.roster_consent(p.id,false))), '[]'::jsonb),
 'requests',case when private_ok then coalesce((select jsonb_agg(to_jsonb(r) order by r.requested_at desc) from public.roster_requests r where manager or r.requested_by=me),'[]'::jsonb) else '[]'::jsonb end,
 'photo_requests',case when manager and private_ok then coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'player_id',r.player_id,'media_id',r.media_id,'status',r.status)) from public.profile_photo_requests r where r.status='pending'),'[]'::jsonb) else '[]'::jsonb end
 ) into result; return result;
end; $function$
