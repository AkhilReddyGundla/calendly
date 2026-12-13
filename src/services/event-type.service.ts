import slugify from "slug";
import { CreateEventTypeDto, UpdateEventTypeDto } from "../dtos/event-type.dto";
import { create, listEventType as hostEventTypes, findActiveByHostIdAndSlug, getByEventTypeIDAndHost, isSlugAvailable, remove, update } from "../repositories/event-types.repositry";
import { conflict, forbidden, notFound } from "../utils/api-error";
import { nanoid } from "nanoid";
import { getById as getUserById, } from "../repositories/user.repositry";
import { startRegenerateHostSlotsWorkflow } from "../temporal/client";

export const createEventTypes = async(hostId: number, data: CreateEventTypeDto)=>{
    const baseSlug = data.slug ?? slugify(data.title, {lower: true});

    if(!baseSlug){
        throw conflict("Unable to generate slug for eventType");
    }

    const available = await isSlugAvailable(hostId, baseSlug);

    const finalSlug = available ? baseSlug : `${baseSlug}-${nanoid(4)}`;
    
    const eventType = create(hostId, {...data, slug: finalSlug});
    await startRegenerateHostSlotsWorkflow({hostId});
    return eventType;
}

export const deleteEventType = async(hostId: number, eventTypeId: number)=>{
    const eventType = await getEventTypeById(hostId, eventTypeId);
    if(!eventType){
        throw notFound("Event is not found");
    }
    if(eventType.hostId !== hostId){
        throw forbidden("You are not authorized to view this event");
    }

    const removedEventType = await remove(hostId, eventTypeId);
    await startRegenerateHostSlotsWorkflow({hostId});
    return removedEventType;
}

export const updateEventType = async(hostId: number, eventTypeId: number, data: UpdateEventTypeDto)=>{
    const eventType = await getByEventTypeIDAndHost(hostId, eventTypeId);
    if(!eventType){
        throw notFound("EventType not found");
    }
   
    if(data.slug && data.slug !== eventType.slug){
        const isSlugTaken = await isSlugAvailable(hostId, data.slug);
        if(isSlugTaken){
            throw conflict("A event-type with slug already exists");
        }
    }
    const updatedEventType = await update(hostId, eventTypeId, data);
    await startRegenerateHostSlotsWorkflow({hostId});

    return updatedEventType;
}

export const listAllEventTypes = async(hostId: number)=>{
    const eventTypes = await hostEventTypes(hostId);
    return eventTypes;
}

export const getEventTypeById = async(hostId: number, eventId: number)=>{
    const host = await getUserById(hostId);
    if(!host){
        throw notFound("Host is not found");
    }

    const eventType = await getByEventTypeIDAndHost(hostId, eventId);
    if(!eventType){
        throw notFound("EventType not found");
    }

    return eventType;
}

export const getEventTypeByIdPublic = async(hostId: number, slug: string)=>{
    const host = await getUserById(hostId);
    if(!host){
        throw notFound("Host is not found");
    }

    const eventType = await findActiveByHostIdAndSlug(hostId, slug);
    if(!eventType){
        throw notFound("EventType not found");
    }
    const publicEventType = {
        title: eventType.title,
        description: eventType.description,
        durationInMinutes: eventType.durationMinutes,
        isActive: eventType.isActive,
        locationType: eventType.locationType,
    }
    const hostDetails = {
        name: host.name,
        createdAt: host.createdAt,
    }
    return {publicEventType, hostDetails};
}